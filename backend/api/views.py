from datetime import timedelta

import jwt
from django.conf import settings
from django.contrib.auth.models import User
from django.db.models import Count, Sum, Q
from django.http import JsonResponse
from django.utils import timezone
from rest_framework.decorators import api_view

from .models import Favorite, Order, Profile, Restaurant


def create_token(user):
    role = getattr(getattr(user, 'profile', None), 'role', 'customer')
    return jwt.encode({'id': user.id, 'email': user.email, 'role': role, 'exp': timezone.now() + timedelta(days=7)}, settings.JWT_SECRET, algorithm='HS256')


def require_user(request):
    header = request.headers.get('Authorization', '')
    if not header.startswith('Bearer '):
        return None
    try:
        payload = jwt.decode(header[7:], settings.JWT_SECRET, algorithms=['HS256'])
        return User.objects.filter(id=payload['id']).first()
    except (jwt.InvalidTokenError, KeyError):
        return None


def public_user(user):
    role = getattr(getattr(user, 'profile', None), 'role', 'customer')
    return {'id': user.id, 'name': user.get_full_name() or user.username, 'email': user.email, 'role': role}


@api_view(['GET'])
def health(request):
    return JsonResponse({'status': 'ok', 'database': 'sqlite connected'})


@api_view(['GET'])
def restaurants(request):
    category = request.query_params.get('category')
    search = request.query_params.get('search')
    rows = Restaurant.objects.all()
    if category and category != 'All':
        rows = rows.filter(category=category)
    if search:
        rows = rows.filter(Q(name__icontains=search) | Q(cuisine__icontains=search))
    rows = rows.order_by('-rating')
    data = [{'id': row.id, 'name': row.name, 'cuisine': row.cuisine, 'rating': str(row.rating),
             'delivery_time': row.delivery_time, 'minimum_order': str(row.minimum_order),
             'offer': row.offer, 'category': row.category, 'image': row.image} for row in rows]
    return JsonResponse(data, safe=False)


@api_view(['POST'])
def register(request):
    name = str(request.data.get('name', '')).strip()
    email = str(request.data.get('email', '')).strip().lower()
    password = str(request.data.get('password', ''))
    if not name or not email or len(password) < 6:
        return JsonResponse({'message': 'Name, valid email, and a password of at least 6 characters are required'}, status=400)
    if User.objects.filter(email__iexact=email).exists():
        return JsonResponse({'message': 'An account with this email already exists'}, status=409)
    user = User.objects.create_user(username=email, email=email, password=password, first_name=name)
    Profile.objects.create(user=user, role='customer')
    return JsonResponse({'token': create_token(user), 'user': public_user(user)}, status=201)


@api_view(['POST'])
def login(request):
    email = str(request.data.get('email', '')).strip().lower()
    password = str(request.data.get('password', ''))
    if not email or not password:
        return JsonResponse({'message': 'Email and password are required'}, status=400)
    try:
        user = User.objects.get(email__iexact=email)
    except User.DoesNotExist:
        return JsonResponse({'message': 'Incorrect email or password'}, status=401)
    if not user.check_password(password):
        return JsonResponse({'message': 'Incorrect email or password'}, status=401)
    return JsonResponse({'token': create_token(user), 'user': public_user(user)})


@api_view(['GET'])
def me(request):
    user = require_user(request)
    if not user:
        return JsonResponse({'message': 'Authentication required'}, status=401)
    data = public_user(user)
    data['created_at'] = user.date_joined.isoformat()
    return JsonResponse(data)


@api_view(['GET'])
def dashboard(request):
    user = require_user(request)
    if not user:
        return JsonResponse({'message': 'Authentication required'}, status=401)
    orders = user.orders.select_related('restaurant').order_by('-created_at')[:8]
    favorites = Restaurant.objects.filter(favorited_by__user=user)
    stats = user.orders.aggregate(
        totalOrders=Count('id'),
        totalSpent=Sum('total'),
        preparingCount=Count('id', filter=Q(status='Preparing')),
        deliveredCount=Count('id', filter=Q(status='Delivered')),
    )
    stats['totalSpent'] = str(stats['totalSpent'] or 0)
    stats['orders'] = [{'id': order.id, 'status': order.status, 'total': str(order.total),
                        'item_count': order.item_count, 'created_at': order.created_at.isoformat(),
                        'restaurant_name': order.restaurant.name if order.restaurant else None} for order in orders]
    stats['favorites'] = [{'id': row.id, 'name': row.name, 'cuisine': row.cuisine, 'rating': str(row.rating),
                           'delivery_time': row.delivery_time, 'minimum_order': str(row.minimum_order),
                           'offer': row.offer, 'category': row.category, 'image': row.image} for row in favorites]
    return JsonResponse(stats)


@api_view(['POST'])
def create_order(request):
    user = require_user(request)
    if not user:
        return JsonResponse({'message': 'Authentication required'}, status=401)
    restaurant_id = request.data.get('restaurantId')
    total = request.data.get('total')
    item_count = request.data.get('itemCount', 1)
    if not restaurant_id or not total or float(total) <= 0:
        return JsonResponse({'message': 'Restaurant and valid total are required'}, status=400)
    restaurant = Restaurant.objects.filter(id=restaurant_id).first()
    if not restaurant:
        return JsonResponse({'message': 'Restaurant not found'}, status=404)
    order = Order.objects.create(user=user, restaurant=restaurant, total=total, item_count=item_count)
    return JsonResponse({'id': order.id, 'status': order.status}, status=201)


@api_view(['POST', 'DELETE'])
def favorite(request, restaurant_id):
    user = require_user(request)
    if not user:
        return JsonResponse({'message': 'Authentication required'}, status=401)
    restaurant = Restaurant.objects.filter(id=restaurant_id).first()
    if not restaurant:
        return JsonResponse({'message': 'Restaurant not found'}, status=404)
    if request.method == 'POST':
        Favorite.objects.get_or_create(user=user, restaurant=restaurant)
        return JsonResponse({'saved': True}, status=201)
    Favorite.objects.filter(user=user, restaurant=restaurant).delete()
    return JsonResponse({'saved': False})
