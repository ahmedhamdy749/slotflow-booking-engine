from django.contrib import admin

from .models import Booking, Service


@admin.register(Service)
class ServiceAdmin(admin.ModelAdmin):
    list_display = ('name', 'organization', 'duration_minutes', 'price', 'is_active', 'created_at')
    list_filter = ('is_active', 'organization')
    search_fields = ('name', 'organization__name')
    autocomplete_fields = ('organization',)


@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = ('id', 'service', 'organization', 'client', 'staff', 'start_time', 'end_time', 'status')
    list_filter = ('status', 'organization', 'start_time')
    search_fields = ('client__username', 'client__email', 'service__name', 'organization__name')
    autocomplete_fields = ('organization', 'service', 'staff', 'client')
