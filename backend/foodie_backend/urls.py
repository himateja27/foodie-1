"""
URL configuration for foodie_backend project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/6.1/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path

from api import views

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/health', views.health),
    path('api/restaurants', views.restaurants),
    path('api/auth/register', views.register),
    path('api/auth/login', views.login),
    path('api/me', views.me),
    path('api/dashboard', views.dashboard),
    path('api/orders', views.create_order),
    path('api/favorites/<int:restaurant_id>', views.favorite),
]
