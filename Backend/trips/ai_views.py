
import json
import logging
from datetime import date

from django.conf import settings

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status

from google import genai
from google.genai import types
from json_repair import repair_json

logger = logging.getLogger(__name__)


class GenerateAITripView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        data = request.data

        destination = str(data.get("destination", "")).strip()
        start_date = str(data.get("startDate", "")).strip()
        days = data.get("days", 5)
        travelers = data.get("travelers", 2)
        budget = str(data.get("budget", "Medium")).strip()
        style = str(data.get("style", "Relaxing")).strip()
        interests = data.get("interests", [])

        # Validate destination
        if not destination:
            return Response(
                {"error": "Please enter a destination."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Validate duration and travellers
        try:
            days = int(days)
            travelers = int(travelers)

            if days < 1 or days > 21:
                raise ValueError()

            if travelers < 1 or travelers > 20:
                raise ValueError()

        except (ValueError, TypeError):
            return Response(
                {"error": "Invalid duration or traveller count."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Validate interests
        if not isinstance(interests, list):
            return Response(
                {"error": "Interests must be a list."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Validate start date
        if start_date:
            try:
                date.fromisoformat(start_date)
            except ValueError:
                return Response(
                    {
                        "error": "Invalid start date. Use YYYY-MM-DD format."
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

        # Read Gemini API key
        api_key = getattr(settings, "GEMINI_API_KEY", None)

        if not api_key:
            return Response(
                {"error": "Gemini API key is not configured."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

        # AI prompt
        prompt = f"""
You are TripGenie AI, a professional global travel guide.

Create a detailed and practical travel itinerary.

TRIP DETAILS:
Destination: {destination}
Start date: {start_date or "Not specified"}
Duration: {days} days
Travellers: {travelers}
Budget: {budget}
Travel style: {style}
Interests: {", ".join(str(item) for item in interests) if interests else "Choose suitable popular interests"}

IMPORTANT:
- Create a complete itinerary for every day.
- Include morning, afternoon and evening activities.
- Recommend real, well-known attractions in the destination.
- Explain what travellers can do at each attraction.
- Include suggested local food and restaurants or food areas.
- Include practical transport options between places.
- Include approximate visit durations.
- Give an estimated budget for the whole group in the destination's local currency.
- Break the budget into accommodation, food, local transport,
  attractions and miscellaneous expenses.
- Suggest suitable accommodation areas and hotel examples.
- Give practical travel tips and local etiquette.
- Do not invent live hotel availability, live prices or opening hours.
- Clearly label estimates and advise checking official sources.
- Do not include flight booking or flight schedules.
- Avoid repeating the same attractions.
- Make the itinerary realistic and suitable for the selected budget and style.
- Return valid JSON only.
- Do not include Markdown code fences.
- Do not add explanations before or after the JSON.
- Use double quotes for all JSON keys and string values.

Return JSON using this structure:

{{
  "title": "A suitable trip title",
  "destination": "{destination}",
  "introduction": "A useful introduction to the destination",
  "best_time_to_visit": "Best time and seasonal advice",
  "local_currency": "Currency name and code",
  "daily_itinerary": [
    {{
      "day": 1,
      "theme": "Day theme",
      "morning": {{
        "activity": "Activity",
        "description": "Detailed explanation",
        "duration": "Suggested duration"
      }},
      "afternoon": {{
        "activity": "Activity",
        "description": "Detailed explanation",
        "duration": "Suggested duration"
      }},
      "evening": {{
        "activity": "Activity",
        "description": "Detailed explanation",
        "duration": "Suggested duration"
      }},
      "food_recommendations": ["Food recommendation"],
      "transport": "How to travel between places",
      "estimated_daily_cost": "Approximate cost"
    }}
  ],
  "attractions": [
    {{
      "name": "Place name",
      "description": "Why visit",
      "category": "Nature, Culture, Shopping etc."
    }}
  ],
  "hotel_areas": [
    {{
      "area": "Area name",
      "reason": "Why stay here",
      "hotel_examples": ["Hotel example"]
    }}
  ],
  "food_guide": [
    {{
      "food": "Food name",
      "description": "What it is"
    }}
  ],
  "budget_breakdown": {{
    "accommodation": "Estimated cost",
    "food": "Estimated cost",
    "transport": "Estimated cost",
    "activities": "Estimated cost",
    "miscellaneous": "Estimated cost",
    "total_estimated_budget": "Estimated total"
  }},
  "transport_guide": ["Transport advice"],
  "travel_tips": ["Useful travel tips"],
  "packing_suggestions": ["Useful packing items"],
  "important_note": "Mention that prices and opening times should be verified."
}}

The daily_itinerary must contain exactly {days} days.
The plan must be detailed, helpful and personalised.
"""

        try:
            client = genai.Client(api_key=api_key)

            models = [
                "gemini-2.5-flash",
                "gemini-3.5-flash-lite",
            ]

            itinerary = None
            last_error = None

            # Try primary and backup Gemini models
            for model_name in models:
                try:
                    logger.info(
                        "Trying Gemini model: %s",
                        model_name
                    )

                    response = client.models.generate_content(
                        model=model_name,
                        contents=prompt,
                        config=types.GenerateContentConfig(
                            response_mime_type="application/json",
                            temperature=0.5,
                            max_output_tokens=12000,
                        ),
                    )

                    if not response.text:
                        raise ValueError(
                            "AI returned an empty response."
                        )

                    raw_response = response.text.strip()

                    # Parse Gemini JSON response
                    try:
                        result = json.loads(raw_response)

                    except json.JSONDecodeError:
                        repaired_json = repair_json(raw_response)
                        result = json.loads(repaired_json)

                    if not isinstance(result, dict):
                        raise ValueError(
                            "Invalid itinerary format."
                        )

                    daily_itinerary = result.get("daily_itinerary")

                    if not isinstance(daily_itinerary, list):
                        raise ValueError(
                            "Daily itinerary is missing."
                        )

                    if len(daily_itinerary) != days:
                        raise ValueError(
                            "AI returned an incomplete itinerary."
                        )

                    itinerary = result

                    logger.info(
                        "Success using Gemini model: %s",
                        model_name
                    )

                    break

                except Exception as error:
                    last_error = error

                    logger.warning(
                        "Gemini model %s failed: %s",
                        model_name,
                        error
                    )

            if itinerary is None:
                raise last_error or Exception(
                    "All Gemini models failed."
                )

            # Do not automatically save generated itinerary.
            # User must click Save to My Trips.

            return Response(
                {
                    "success": True,
                    "message": "AI travel guide generated successfully!",
                    "itinerary": itinerary,
                },
                status=status.HTTP_200_OK
            )

        except Exception as error:
            logger.exception(
                "Gemini itinerary generation failed"
            )

            return Response(
                {
                    "error": str(error),
                    "message": (
                        "Unable to generate your travel plan right now."
                    )
                },
                status=status.HTTP_503_SERVICE_UNAVAILABLE
            )
