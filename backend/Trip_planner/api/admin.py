from django.contrib import admin

# Register your models here.
"""
Django Admin configuration for Smart Trip Planner.

Access at: http://localhost:8000/admin/
Default credentials after setup: admin / admin123
"""

from .models import Destination, Place, Hotel, Restaurant, Transport, TripPlan, Booking


@admin.register(Destination)
class DestinationAdmin(admin.ModelAdmin):
    list_display  = ['name', 'state', 'best_time_to_visit', 'latitude', 'longitude']
    search_fields = ['name', 'state']
    ordering      = ['state', 'name']


@admin.register(Place)
class PlaceAdmin(admin.ModelAdmin):
    list_display  = ['name', 'destination', 'category', 'entry_fee', 'visit_duration_hours']
    list_filter   = ['destination', 'category']
    search_fields = ['name', 'description']


@admin.register(Hotel)
class HotelAdmin(admin.ModelAdmin):
    list_display  = ['name', 'destination', 'category', 'price_per_night', 'rating', 'available_rooms']
    list_filter   = ['destination', 'category']
    search_fields = ['name', 'address']
    ordering      = ['destination', 'category', 'price_per_night']


@admin.register(Restaurant)
class RestaurantAdmin(admin.ModelAdmin):
    list_display  = ['name', 'destination', 'cuisine', 'avg_cost_per_person', 'rating', 'is_veg']
    list_filter   = ['destination', 'cuisine', 'is_veg']
    search_fields = ['name', 'address']


@admin.register(Transport)
class TransportAdmin(admin.ModelAdmin):
    list_display  = ['transport_type', 'operator', 'origin_city', 'destination_city',
                     'departure_time', 'duration_hours', 'price', 'available_seats']
    list_filter   = ['transport_type']
    search_fields = ['origin_city', 'destination_city', 'operator']
    ordering      = ['transport_type', 'origin_city']


@admin.register(TripPlan)
class TripPlanAdmin(admin.ModelAdmin):
    list_display  = ['user', 'destination', 'num_days', 'start_date',
                     'num_travelers', 'budget_preference', 'total_estimated_cost', 'created_at']
    list_filter   = ['destination', 'budget_preference']
    search_fields = ['user__username', 'destination__name']
    readonly_fields = ['itinerary', 'created_at']


@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display  = ['booking_ref', 'user', 'booking_type', 'status',
                     'total_amount', 'num_guests', 'created_at']
    list_filter   = ['booking_type', 'status']
    search_fields = ['booking_ref', 'user__username']
    readonly_fields = ['booking_ref', 'created_at']
    ordering      = ['-created_at']