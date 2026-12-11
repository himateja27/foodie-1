from django.contrib.auth.models import User
from django.db import models


class Profile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    role = models.CharField(max_length=20, default='customer')


class Restaurant(models.Model):
    name = models.CharField(max_length=200)
    cuisine = models.CharField(max_length=200)
    rating = models.DecimalField(max_digits=3, decimal_places=1, default=4.5)
    delivery_time = models.CharField(max_length=50)
    minimum_order = models.DecimalField(max_digits=8, decimal_places=2)
    offer = models.CharField(max_length=100, blank=True)
    category = models.CharField(max_length=50)
    image = models.URLField()


class Order(models.Model):
    STATUS_CHOICES = [
        ('Preparing', 'Preparing'),
        ('On the way', 'On the way'),
        ('Delivered', 'Delivered'),
        ('Cancelled', 'Cancelled'),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='orders')
    restaurant = models.ForeignKey(Restaurant, null=True, on_delete=models.SET_NULL, related_name='orders')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Preparing')
    total = models.DecimalField(max_digits=10, decimal_places=2)
    item_count = models.PositiveIntegerField(default=1)
    created_at = models.DateTimeField(auto_now_add=True)


class Favorite(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='favorites')
    restaurant = models.ForeignKey(Restaurant, on_delete=models.CASCADE, related_name='favorited_by')

    class Meta:
        unique_together = ('user', 'restaurant')
