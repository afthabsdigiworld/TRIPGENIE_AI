

from django.urls import path

from .views import (
    TripListCreateView,
    TripDetailView,
    SavedHotelListCreateView,
    SavedHotelDeleteView,
)
from .ai_views import GenerateAITripView
from .budget_views import GenerateBudgetView


urlpatterns = [
    path("", TripListCreateView.as_view(), name="trip-list-create"),

    path("generate/", GenerateAITripView.as_view(), name="generate-ai-trip"),

    path("<int:pk>/", TripDetailView.as_view(), name="trip-detail"),

    path("budget/", GenerateBudgetView.as_view(), name="generate-budget"),

    path(
        "saved-hotels/",
        SavedHotelListCreateView.as_view(),
        name="saved-hotel-list",
    ),

    path(
        "saved-hotels/<int:pk>/",
        SavedHotelDeleteView.as_view(),
        name="saved-hotel-delete",
    ),
]
