from django.shortcuts import render

# Create your views here.
"""
API Views for Smart Trip Planner.

Sections:
    1. Auth        – Register, Login, Profile
    2. Destination – List, Detail
    3. Transport   – Search
    4. TripPlan    – Generate, List, Detail
    5. Booking     – Create, History, Cancel
"""

from rest_framework import status, generics
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from datetime import date, timedelta
import math

from .models import Destination, Place, Hotel, Restaurant, Transport, TripPlan, Booking
from .serializers import (
    UserSerializer, RegisterSerializer,
    DestinationSerializer, DestinationListSerializer,
    HotelSerializer, RestaurantSerializer,
    TransportSerializer,
    TripPlanSerializer,
    BookingSerializer,
)


# ══════════════════════════════════════════════════════════════════════════════
# 1. AUTH VIEWS
# ══════════════════════════════════════════════════════════════════════════════

class RegisterView(APIView):
    """
    POST /api/auth/register/
    Create a new user account and return JWT tokens.

    Request body:
        username, email, first_name, last_name, password, password2

    Response:
        { user: {...}, access: "...", refresh: "..." }
    """
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            refresh = RefreshToken.for_user(user)
            return Response({
                'user':    UserSerializer(user).data,
                'access':  str(refresh.access_token),
                'refresh': str(refresh),
            }, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class LoginView(APIView):
    """
    POST /api/auth/login/
    Authenticate with username + password and return JWT tokens.

    Request body:
        { username: "...", password: "..." }

    Response:
        { user: {...}, access: "...", refresh: "..." }
    """
    permission_classes = [AllowAny]

    def post(self, request):
        username = request.data.get('username', '').strip()
        password = request.data.get('password', '')

        if not username or not password:
            return Response(
                {'error': 'Username and password are required.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        user = authenticate(username=username, password=password)
        if user is None:
            return Response(
                {'error': 'Invalid username or password.'},
                status=status.HTTP_401_UNAUTHORIZED
            )

        if not user.is_active:
            return Response(
                {'error': 'This account has been disabled.'},
                status=status.HTTP_403_FORBIDDEN
            )

        refresh = RefreshToken.for_user(user)
        return Response({
            'user':    UserSerializer(user).data,
            'access':  str(refresh.access_token),
            'refresh': str(refresh),
        }, status=status.HTTP_200_OK)


class ProfileView(APIView):
    """
    GET  /api/auth/profile/  — return logged-in user's profile
    PUT  /api/auth/profile/  — update first_name, last_name, email
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(UserSerializer(request.user).data)

    def put(self, request):
        serializer = UserSerializer(request.user, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# ══════════════════════════════════════════════════════════════════════════════
# 2. DESTINATION VIEWS
# ══════════════════════════════════════════════════════════════════════════════

class DestinationListView(generics.ListAPIView):
    """
    GET /api/destinations/
    GET /api/destinations/?search=goa

    Returns a list of all destinations.
    Optional ?search= filters by name or state (case-insensitive).
    No authentication required.
    """
    permission_classes = [AllowAny]
    serializer_class   = DestinationListSerializer

    def get_queryset(self):
        qs     = Destination.objects.all()
        search = self.request.query_params.get('search', '').strip()
        if search:
            qs = qs.filter(name__icontains=search) | qs.filter(state__icontains=search)
        return qs


class DestinationDetailView(generics.RetrieveAPIView):
    """
    GET /api/destinations/<id>/

    Returns full destination detail including nested places,
    hotels, and restaurants. No authentication required.
    """
    permission_classes = [AllowAny]
    serializer_class   = DestinationSerializer
    queryset           = Destination.objects.all()


# ══════════════════════════════════════════════════════════════════════════════
# 3. TRANSPORT VIEWS
# ══════════════════════════════════════════════════════════════════════════════
class TransportSearchView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        qs = Transport.objects.all()

        origin = request.query_params.get("origin", "").strip()
        destination = request.query_params.get("destination", "").strip()
        transport_type = request.query_params.get("type", "").strip()

        # Normalize frontend names
        city_map = {
            "Kerala Backwaters": "Kerala",
            "Kerala": "Kerala",
            "Goa": "Goa",
            "Jaipur": "Jaipur",
            "Agra": "Agra",
            "Manali": "Manali",
            "Mumbai": "Mumbai",
        }

        if origin:
            origin = city_map.get(origin, origin)

        if destination:
            destination = city_map.get(destination, destination)

        if origin:
            qs = qs.filter(origin_city__iexact=origin)

        if destination:
            qs = qs.filter(destination_city__iexact=destination)

        if transport_type:
            qs = qs.filter(transport_type__iexact=transport_type)

        # fallback reverse route if none found
        if not qs.exists() and origin and destination:
            qs = Transport.objects.filter(
                origin_city__iexact=destination,
                destination_city__iexact=origin
            )

            if transport_type:
                qs = qs.filter(
                    transport_type__iexact=transport_type
                )

        serializer = TransportSerializer(qs, many=True)
        return Response(serializer.data)


# ══════════════════════════════════════════════════════════════════════════════
# 4. TRIP PLAN VIEWS
# ══════════════════════════════════════════════════════════════════════════════

class GenerateTripPlanView(APIView):
    """
    POST /api/trips/generate/
    Requires authentication.

    Generates a complete day-wise trip plan and saves it to the database.

    Request body:
        {
            "destination_id":   3,
            "num_days":         4,
            "start_date":       "2026-05-01",
            "num_travelers":    2,
            "budget_preference": "mid"   // "budget" | "mid" | "luxury"
        }

    Response:
        Full trip plan with itinerary, hotels, restaurants, and budget breakdown.
    """
    permission_classes = [IsAuthenticated]

    def post(self, request):
        # ── Validate inputs ────────────────────────────────────────────────
        destination_id = request.data.get('destination_id')
        if not destination_id:
            return Response({'error': 'destination_id is required.'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            num_days = int(request.data.get('num_days', 3))
            if num_days < 1 or num_days > 30:
                raise ValueError
        except (ValueError, TypeError):
            return Response({'error': 'num_days must be an integer between 1 and 30.'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            num_travelers = int(request.data.get('num_travelers', 1))
            if num_travelers < 1:
                raise ValueError
        except (ValueError, TypeError):
            return Response({'error': 'num_travelers must be a positive integer.'}, status=status.HTTP_400_BAD_REQUEST)

        budget_pref = request.data.get('budget_preference', 'mid')
        if budget_pref not in ('budget', 'mid', 'luxury'):
            budget_pref = 'mid'

        start_date_str = request.data.get('start_date', str(date.today()))
        try:
            start_date = date.fromisoformat(start_date_str)
        except (ValueError, TypeError):
            start_date = date.today()

        # ── Fetch destination ──────────────────────────────────────────────
        try:
            destination = Destination.objects.get(id=destination_id)
        except Destination.DoesNotExist:
            return Response({'error': 'Destination not found.'}, status=status.HTTP_404_NOT_FOUND)

        # ── Fetch related data ─────────────────────────────────────────────
        places      = list(destination.places.all())
        restaurants = list(destination.restaurants.all())

        # Prefer hotels matching budget; fall back to all hotels
        hotels = destination.hotels.filter(category=budget_pref)
        if not hotels.exists():
            hotels = destination.hotels.all()
        recommended_hotel = hotels.first()

        # ── Build day-wise itinerary ───────────────────────────────────────
        places_per_day = max(2, math.ceil(len(places) / max(num_days, 1)))
        itinerary      = []
        place_idx      = 0

        for day_num in range(1, num_days + 1):
            # Assign places for this day
            day_places = []
            for _ in range(places_per_day):
                if place_idx < len(places):
                    p = places[place_idx]
                    day_places.append({
                        'id':          p.id,
                        'name':        p.name,
                        'description': p.description,
                        'duration':    p.visit_duration_hours,
                        'entry_fee':   float(p.entry_fee),
                        'latitude':    p.latitude,
                        'longitude':   p.longitude,
                        'category':    p.category,
                    })
                    place_idx += 1

            # Suggest 2 restaurants per day (lunch + dinner)
            day_restaurants = []
            for i, r in enumerate(restaurants[:2]):
                day_restaurants.append({
                    'id':       r.id,
                    'name':     r.name,
                    'cuisine':  r.cuisine,
                    'avg_cost': float(r.avg_cost_per_person),
                    'meal':     'Lunch' if i == 0 else 'Dinner',
                })

            itinerary.append({
                'day':         day_num,
                'date':        str(start_date + timedelta(days=day_num - 1)),
                'places':      day_places,
                'restaurants': day_restaurants,
            })

        # ── Budget calculation ─────────────────────────────────────────────
        hotel_cost       = (float(recommended_hotel.price_per_night) * num_days * num_travelers
                            if recommended_hotel else 0)
        food_cost        = float(sum(r.avg_cost_per_person for r in restaurants[:2])) * 3 * num_days * num_travelers
        entry_fees_cost  = float(sum(p.entry_fee for p in places)) * num_travelers
        local_transport  = 500 * num_travelers   # ₹500 per person buffer

        total_cost = hotel_cost + food_cost + entry_fees_cost + local_transport

        budget_breakdown = {
            'hotel':           round(hotel_cost, 2),
            'food':            round(food_cost, 2),
            'entry_fees':      round(entry_fees_cost, 2),
            'local_transport': local_transport,
            'total':           round(total_cost, 2),
        }

        # ── Save TripPlan to DB ────────────────────────────────────────────
        hotel_snapshot = {}
        if recommended_hotel:
            hotel_snapshot = {
                'id':              recommended_hotel.id,
                'name':            recommended_hotel.name,
                'category':        recommended_hotel.category,
                'price_per_night': float(recommended_hotel.price_per_night),
                'rating':          recommended_hotel.rating,
                'address':         recommended_hotel.address,
                'latitude':        recommended_hotel.latitude,
                'longitude':       recommended_hotel.longitude,
            }

        trip = TripPlan.objects.create(
            user                 = request.user,
            destination          = destination,
            num_days             = num_days,
            start_date           = start_date,
            num_travelers        = num_travelers,
            budget_preference    = budget_pref,
            total_estimated_cost = total_cost,
            itinerary            = {
                'days':   itinerary,
                'hotel':  hotel_snapshot,
                'budget': budget_breakdown,
            },
        )

        # ── Build response ─────────────────────────────────────────────────
        return Response({
            'trip_id':           trip.id,
            'destination':       DestinationListSerializer(destination).data,
            'num_days':          num_days,
            'start_date':        str(start_date),
            'num_travelers':     num_travelers,
            'budget_preference': budget_pref,
            'itinerary':         itinerary,
            'recommended_hotel': HotelSerializer(recommended_hotel).data if recommended_hotel else None,
            'all_hotels':        HotelSerializer(destination.hotels.all(), many=True).data,
            'restaurants':       RestaurantSerializer(destination.restaurants.all(), many=True).data,
            'budget':            budget_breakdown,
        }, status=status.HTTP_201_CREATED)


class TripPlanListView(generics.ListAPIView):
    """
    GET /api/trips/
    Returns all trip plans belonging to the logged-in user.
    """
    permission_classes = [IsAuthenticated]
    serializer_class   = TripPlanSerializer

    def get_queryset(self):
        return TripPlan.objects.filter(user=self.request.user)


class TripPlanDetailView(generics.RetrieveAPIView):
    """
    GET /api/trips/<id>/
    Returns a single trip plan. User must own the trip.
    """
    permission_classes = [IsAuthenticated]
    serializer_class   = TripPlanSerializer

    def get_queryset(self):
        return TripPlan.objects.filter(user=self.request.user)


# ══════════════════════════════════════════════════════════════════════════════
# 5. BOOKING VIEWS
# ══════════════════════════════════════════════════════════════════════════════

class CreateBookingView(APIView):
    """
    POST /api/bookings/create/
    Requires authentication.

    For hotel booking:
        {
            "booking_type":   "hotel",
            "hotel_id":       5,
            "trip_id":        3,            // optional
            "check_in_date":  "2026-05-01",
            "check_out_date": "2026-05-04",
            "num_guests":     2
        }

    For transport booking:
        {
            "booking_type": "transport",
            "transport_id": 2,
            "travel_date":  "2026-05-01",
            "num_guests":   2
        }
    """
    permission_classes = [IsAuthenticated]

    def post(self, request):
        booking_type = request.data.get('booking_type', '').strip()
        trip_id      = request.data.get('trip_id')

        # Optional: link to a trip plan
        trip = None
        if trip_id:
            try:
                trip = TripPlan.objects.get(id=trip_id, user=request.user)
            except TripPlan.DoesNotExist:
                pass  # booking still proceeds without trip link

        # ── Hotel booking ──────────────────────────────────────────────────
        if booking_type == 'hotel':
            hotel_id = request.data.get('hotel_id')
            if not hotel_id:
                return Response({'error': 'hotel_id is required for hotel bookings.'}, status=status.HTTP_400_BAD_REQUEST)

            try:
                hotel = Hotel.objects.get(id=hotel_id)
            except Hotel.DoesNotExist:
                return Response({'error': 'Hotel not found.'}, status=status.HTTP_404_NOT_FOUND)

            check_in_str  = request.data.get('check_in_date', str(date.today()))
            check_out_str = request.data.get('check_out_date', str(date.today()))
            guests        = int(request.data.get('num_guests', 1))

            try:
                check_in  = date.fromisoformat(check_in_str)
                check_out = date.fromisoformat(check_out_str)
                nights    = max(1, (check_out - check_in).days)
            except (ValueError, TypeError):
                nights    = 1
                check_in  = date.today()
                check_out = date.today()

            amount = float(hotel.price_per_night) * nights * guests

            booking = Booking.objects.create(
                user           = request.user,
                trip_plan      = trip,
                booking_type   = 'hotel',
                hotel          = hotel,
                check_in_date  = check_in,
                check_out_date = check_out,
                num_guests     = guests,
                total_amount   = amount,
            )

        # ── Transport booking ──────────────────────────────────────────────
        elif booking_type == 'transport':
            transport_id = request.data.get('transport_id')
            if not transport_id:
                return Response({'error': 'transport_id is required for transport bookings.'}, status=status.HTTP_400_BAD_REQUEST)

            try:
                transport = Transport.objects.get(id=transport_id)
            except Transport.DoesNotExist:
                return Response({'error': 'Transport not found.'}, status=status.HTTP_404_NOT_FOUND)

            travel_date_str = request.data.get('travel_date', str(date.today()))
            try:
                travel_date = date.fromisoformat(travel_date_str)
            except (ValueError, TypeError):
                travel_date = date.today()

            travelers = int(request.data.get('num_guests', 1))
            amount    = float(transport.price) * travelers

            booking = Booking.objects.create(
                user         = request.user,
                trip_plan    = trip,
                booking_type = 'transport',
                transport    = transport,
                travel_date  = travel_date,
                num_guests   = travelers,
                total_amount = amount,
            )

        else:
            return Response(
                {'error': "booking_type must be 'hotel' or 'transport'."},
                status=status.HTTP_400_BAD_REQUEST
            )

        return Response(BookingSerializer(booking).data, status=status.HTTP_201_CREATED)


class BookingHistoryView(generics.ListAPIView):
    """
    GET /api/bookings/
    Returns all bookings for the logged-in user, newest first.
    """
    permission_classes = [IsAuthenticated]
    serializer_class   = BookingSerializer

    def get_queryset(self):
        return Booking.objects.filter(user=self.request.user)


class CancelBookingView(APIView):
    """
    POST /api/bookings/<id>/cancel/
    Marks a booking as cancelled. User must own the booking.
    """
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        try:
            booking = Booking.objects.get(id=pk, user=request.user)
        except Booking.DoesNotExist:
            return Response({'error': 'Booking not found.'}, status=status.HTTP_404_NOT_FOUND)

        if booking.status == 'cancelled':
            return Response({'error': 'Booking is already cancelled.'}, status=status.HTTP_400_BAD_REQUEST)

        booking.status = 'cancelled'
        booking.save()
        return Response(BookingSerializer(booking).data, status=status.HTTP_200_OK)