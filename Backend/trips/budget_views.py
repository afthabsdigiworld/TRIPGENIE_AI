
import json
import re

from django.conf import settings
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from google import genai


class GenerateBudgetView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        destination = str(request.data.get("destination", "")).strip()
        travel_date = str(request.data.get("travelDate", "")).strip()
        style = str(request.data.get("style", "Moderate")).strip()

        try:
            days = int(request.data.get("days", 5))
            travelers = int(request.data.get("travelers", 2))
            budget = float(request.data.get("budget", 0))
        except (TypeError, ValueError):
            return Response(
                {"error": "Please enter valid trip details."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not destination:
            return Response(
                {"error": "Please enter a destination."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not 1 <= days <= 60 or not 1 <= travelers <= 20 or budget <= 0:
            return Response(
                {"error": "Check your days, travellers and budget."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if style not in ["Budget", "Moderate", "Luxury"]:
            style = "Moderate"

        api_key = getattr(settings, "GEMINI_API_KEY", None)

        if not api_key:
            return Response(
                {"error": "Gemini API key is not configured in backend."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE
            )

        prompt = f"""
You are TripGenie AI, an expert travel budget planner.

Create a detailed travel budget guide using these details:

Destination: {destination}
Travel date: {travel_date}
Duration: {days} days
Travellers: {travelers}
Total budget: INR {budget}
Travel style: {style}

IMPORTANT:
- Do not include flights, flight tickets or flight timings.
- All amounts must be in INR.
- Give realistic approximate estimates, not guaranteed live prices.
- Do not claim hotel availability or live prices.
- Hotel names, if suggested, must be clearly labelled as examples to verify.
- Calculate accommodation for {days} nights.
- Consider the number of travellers.
- Include food, local transport, activities, shopping and emergency reserve.
- If the budget is insufficient, explain why and suggest ways to reduce costs.
- Daily expenses must cover all {days} days.
- Return valid JSON only. Do not use Markdown or code fences.

Return this JSON structure:

{{
  "title": "Travel Budget Guide",
  "destination": "{destination}",
  "currency": "INR",
  "budget_status": "Within budget or Over budget",
  "total_budget": 0,
  "estimated_total": 0,
  "remaining_budget": 0,
  "daily_budget": 0,
  "per_person_budget": 0,
  "hotel": {{
    "minimum_estimate": 0,
    "recommended_estimate": 0,
    "nights": {days},
    "accommodation_type": "Suggested accommodation type",
    "note": "Approximate hotel cost for the group"
  }},
  "hotel_recommendations": [
    {{
      "name": "Example hotel name",
      "area": "Area or neighbourhood",
      "estimated_nightly_cost": 0,
      "official_website": ""
    }}
  ],
  "expenses": {{
    "accommodation": 0,
    "food": 0,
    "transport": 0,
    "activities": 0,
    "shopping": 0,
    "emergency": 0
  }},
  "daily_expenses": [
    {{
      "day": 1,
      "description": "Daily activities and expenses",
      "estimated_cost": 0
    }}
  ],
  "saving_tips": [
    "Money saving tip"
  ],
  "recommendation": "Overall budget recommendation",
  "important_note": "All prices are estimates. Verify hotel rates and availability."
}}

Use exactly {days} entries in daily_expenses.
The total expense categories should reasonably add up to estimated_total.
remaining_budget = total_budget - estimated_total.
"""

        try:
            client = genai.Client(api_key=api_key)

            result = None
            last_error = None

            for model_name in [
                "gemini-2.5-flash",
                "gemini-3.5-flash-lite"
            ]:
                try:
                    response = client.models.generate_content(
                        model=model_name,
                        contents=prompt,
                        config={
                            "response_mime_type": "application/json"
                        }
                    )

                    if response.text:
                        result = response.text
                        break

                except Exception as exc:
                    last_error = str(exc)

            if not result:
                return Response(
                    {
                        "error": "AI budget generation is temporarily unavailable.",
                        "details": last_error or "No response received from AI."
                    },
                    status=status.HTTP_503_SERVICE_UNAVAILABLE
                )

            cleaned = re.sub(
                r"^```(?:json)?\s*|\s*```$",
                "",
                result.strip(),
                flags=re.IGNORECASE
            )

            budget_data = json.loads(cleaned)

            return Response(
                {
                    "success": True,
                    "message": "AI travel budget generated successfully.",
                    "budget": budget_data
                },
                status=status.HTTP_200_OK
            )

        except json.JSONDecodeError:
            return Response(
                {"error": "AI returned an invalid budget response. Please try again."},
                status=status.HTTP_502_BAD_GATEWAY
            )

        except Exception as exc:
            return Response(
                {
                    "error": "Unable to generate your AI budget right now.",
                    "details": str(exc)
                },
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
