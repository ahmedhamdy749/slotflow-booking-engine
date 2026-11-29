from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import BookingViewSet, ServiceViewSet

services_router = DefaultRouter()
services_router.register(r'services', ServiceViewSet, basename='organization-services')

bookings_router = DefaultRouter()
bookings_router.register(r'bookings', BookingViewSet, basename='organization-bookings')

urlpatterns = [
    path('', include(services_router.urls)),
    path('', include(bookings_router.urls)),
]
