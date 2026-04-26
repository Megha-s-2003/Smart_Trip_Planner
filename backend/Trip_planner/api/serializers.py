"""
DRF Serializers for Smart Trip Planner.

Serializers convert model instances ↔ Python dicts (JSON).
"""

from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Destination, Place, Hotel, Restaurant, Transport, TripPlan, Booking


# ─── Auth Serializers ──────────────────────────────────────────────────────────

class UserSerializer(serializers.ModelSerializer):
    """Read / update user profile."""
    class Meta:
        model  = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name']


class RegisterSerializer(serializers.ModelSerializer):
    """Register a new user with password confirmation."""
    password  = serializers.CharField(write_only=True, min_length=6, style={'input_type': 'password'})
    password2 = serializers.CharField(write_only=True, label='Confirm Password')

    class Meta:
        model  = User
        fields = ['username', 'email', 'first_name', 'last_name', 'password', 'password2']

    def validate(self, data):
        if data['password'] != data['password2']:
            raise serializers.ValidationError({"password": "Passwords do not match."})
        return data

    def create(self, validated_data):
        validated_data.pop('password2')
        password = validated_data.pop('password')
        user = User(**validated_data)
        user.set_password(password)   # hashes the password
        user.save()
        return user


# ─── Core Model Serializers ────────────────────────────────────────────────────

class PlaceSerializer(serializers.ModelSerializer):
    class Meta:
        model  = Place
        fields = '__all__'


class HotelSerializer(serializers.ModelSerializer):
    class Meta:
        model  = Hotel
        fields = '__all__'


class RestaurantSerializer(serializers.ModelSerializer):
    class Meta:
        model  = Restaurant
        fields = '__all__'


class TransportSerializer(serializers.ModelSerializer):
    class Meta:
        model  = Transport
        fields = '__all__'


# ─── Destination Serializers ───────────────────────────────────────────────────

class DestinationListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for listing destinations (no nested data)."""
    class Meta:
        model  = Destination
        fields = ['id', 'name', 'state', 'description',
                  'image_url', 'latitude', 'longitude', 'best_time_to_visit']


class DestinationSerializer(serializers.ModelSerializer):
    """Full serializer for destination detail — includes all related data."""
    places      = PlaceSerializer(many=True, read_only=True)
    hotels      = HotelSerializer(many=True, read_only=True)
    restaurants = RestaurantSerializer(many=True, read_only=True)

    class Meta:
        model  = Destination
        fields = '__all__'


# ─── TripPlan Serializer ───────────────────────────────────────────────────────

class TripPlanSerializer(serializers.ModelSerializer):
    destination_detail = DestinationListSerializer(source='destination', read_only=True)
    username           = serializers.CharField(source='user.username', read_only=True)

    class Meta:
        model  = TripPlan
        fields = '__all__'
        read_only_fields = ['user', 'itinerary', 'total_estimated_cost', 'created_at']


# ─── Booking Serializer ────────────────────────────────────────────────────────

class BookingSerializer(serializers.ModelSerializer):
    hotel_detail     = HotelSerializer(source='hotel', read_only=True)
    transport_detail = TransportSerializer(source='transport', read_only=True)
    username         = serializers.CharField(source='user.username', read_only=True)

    class Meta:
        model  = Booking
        fields = '__all__'
        read_only_fields = ['user', 'booking_ref', 'status', 'created_at']