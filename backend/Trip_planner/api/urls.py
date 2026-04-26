"""
API URL routes for Smart Trip Planner.

Base prefix: /api/   (defined in tripplanner/urls.py)

Full endpoint list:
    POST   /api/auth/register/          – Register new account
    POST   /api/auth/login/             – Login, get JWT tokens
    GET    /api/auth/profile/           – Get own profile  [auth]
    PUT    /api/auth/profile/           – Update own profile [auth]

    GET    /api/destinations/           – List all destinations
    GET    /api/destinations/?search=X  – Search destinations
    GET    /api/destinations/<id>/      – Destination detail + places/hotels/restaurants

    GET    /api/transport/              – List / search transport routes

    POST   /api/trips/generate/         – Generate trip plan  [auth]
    GET    /api/trips/                  – List user's trip plans [auth]
    GET    /api/trips/<id>/             – Single trip plan detail [auth]

    POST   /api/bookings/create/        – Create hotel or transport booking [auth]
    GET    /api/bookings/               – List user's booking history [auth]
    POST   /api/bookings/<id>/cancel/   – Cancel a booking [auth]

    POST   /api/token/refresh/          – Refresh JWT access token
"""

from django.urls import path
from rest_framework_simplejwt.views import TokenObtainPairView

from . import views

urlpatterns = [

    # ── Authentication ──────────────────────────────────────────────────────
    path('auth/register/',  views.RegisterView.as_view(),  name='auth-register'),
    path('auth/login/',     views.LoginView.as_view(),     name='auth-login'),
    path('auth/profile/',   views.ProfileView.as_view(),   name='auth-profile'),

    # Standard JWT obtain pair (alternative to custom login)
    path('auth/token/',     TokenObtainPairView.as_view(), name='token-obtain-pair'),

    # ── Destinations ────────────────────────────────────────────────────────
    path('destinations/',        views.DestinationListView.as_view(),   name='destination-list'),
    path('destinations/<int:pk>/', views.DestinationDetailView.as_view(), name='destination-detail'),

    # ── Transport ───────────────────────────────────────────────────────────
    path('transport/', views.TransportSearchView.as_view(), name='transport-search'),

    # ── Trip Plans ──────────────────────────────────────────────────────────
    path('trips/generate/', views.GenerateTripPlanView.as_view(), name='trip-generate'),
    path('trips/',          views.TripPlanListView.as_view(),     name='trip-list'),
    path('trips/<int:pk>/', views.TripPlanDetailView.as_view(),   name='trip-detail'),

    # ── Bookings ────────────────────────────────────────────────────────────
    path('bookings/',               views.BookingHistoryView.as_view(), name='booking-history'),
    path('bookings/create/',        views.CreateBookingView.as_view(),  name='booking-create'),
    path('bookings/<int:pk>/cancel/', views.CancelBookingView.as_view(), name='booking-cancel'),
]