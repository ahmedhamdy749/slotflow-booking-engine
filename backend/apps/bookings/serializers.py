from rest_framework import serializers

from .models import Booking, Service
from .services import create_booking


class ServiceSerializer(serializers.ModelSerializer):
    organization_name = serializers.CharField(source='organization.name', read_only=True)

    class Meta:
        model = Service
        fields = [
            'id',
            'organization',
            'organization_name',
            'name',
            'description',
            'duration_minutes',
            'price',
            'is_active',
            'created_at',
            'updated_at',
        ]
        read_only_fields = [
            'id',
            'organization',
            'created_at',
            'updated_at',
        ]

    def validate_duration_minutes(self, value):
        if value <= 0:
            raise serializers.ValidationError("Duration must be greater than zero.")
        return value

    def validate_price(self, value):
        if value < 0:
            raise serializers.ValidationError("Price cannot be negative.")
        return value


class BookingSerializer(serializers.ModelSerializer):
    service_name = serializers.CharField(source='service.name', read_only=True)
    client_username = serializers.CharField(source='client.username', read_only=True)
    staff_username = serializers.CharField(source='staff.username', read_only=True, allow_null=True)

    class Meta:
        model = Booking
        fields = [
            'id',
            'organization',
            'service',
            'service_name',
            'staff',
            'staff_username',
            'client',
            'client_username',
            'start_time',
            'end_time',
            'status',
            'notes',
            'created_at',
            'updated_at',
        ]
        read_only_fields = [
            'id',
            'organization',
            'client',
            'end_time',
            'status',
            'created_at',
            'updated_at',
        ]

    def create(self, validated_data):
        request = self.context.get('request')
        organization = self.context['organization']

        return create_booking(
            organization=organization,
            service=validated_data['service'],
            client=request.user,
            start_time=validated_data['start_time'],
            staff=validated_data.get('staff'),
            notes=validated_data.get('notes', ''),
        )