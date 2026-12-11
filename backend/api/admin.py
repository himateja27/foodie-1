from django.contrib import admin

from .models import Favorite, Order, Profile, Restaurant

admin.site.register(Profile)
admin.site.register(Restaurant)
admin.site.register(Order)
admin.site.register(Favorite)
