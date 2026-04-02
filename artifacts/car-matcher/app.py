import streamlit as st
from google import genai
from google.genai import types
import os
import json
import re

# ── Page config ──────────────────────────────────────────────────────────────
st.set_page_config(
    page_title="CarAssist",
    page_icon="🚗",
    layout="centered",
)

# ── Gemini setup ─────────────────────────────────────────────────────────────
GOOGLE_API_KEY = os.environ.get("GOOGLE_API_KEY", "")
gemini_client = genai.Client(api_key=GOOGLE_API_KEY) if GOOGLE_API_KEY else None

# ── Session state defaults ────────────────────────────────────────────────────
if "logged_in" not in st.session_state:
    st.session_state.logged_in = False
if "username" not in st.session_state:
    st.session_state.username = ""
if "results" not in st.session_state:
    st.session_state.results = None
if "page" not in st.session_state:
    st.session_state.page = "landing"


# ── Helper: call Gemini ───────────────────────────────────────────────────────
def match_cars_with_gemini(preferences: dict) -> dict:
    """Send user preferences to Gemini and get structured car recommendations."""

    budget_labels = {
        "under_20k": "Under $20,000",
        "20k_40k": "$20,000 – $40,000",
        "40k_60k": "$40,000 – $60,000",
        "over_60k": "Over $60,000",
    }
    priorities_labels = {
        "fuel_economy": "Fuel Economy",
        "reliability": "Reliability",
        "performance": "Performance",
        "luxury": "Luxury",
        "cargo_space": "Cargo Space",
    }

    priorities_str = ", ".join(
        priorities_labels.get(p, p) for p in preferences.get("priorities", [])
    ) or "No specific priorities"

    prompt = f"""
You are an expert automotive advisor. A car buyer has provided the following preferences:

- Budget: {budget_labels.get(preferences.get("budget", ""), preferences.get("budget", ""))}
- Preferred body style: {preferences.get("body_style", "").replace("_", " ").title()}
- Fuel type: {preferences.get("fuel_type", "").replace("_", " ").title()}
- Primary use: {preferences.get("primary_use", "").replace("_", " ").title()}
- Passengers needed: {preferences.get("passengers", "").replace("_", " ").title()}
- Priorities: {priorities_str}

Task: Recommend the TOP 4 best-matching car makes and models available for purchase in the United States in 2024-2026.

Return ONLY a valid JSON object with this exact shape (no markdown, no code fences, no backticks, no commentary):
{{
  "matches": [
    {{
      "make": "Toyota",
      "model": "Camry",
      "why_it_fits": "Explain why this exact make/model fits the buyer in 2-3 sentences.",
      "pros": ["Pros (short strings)"],
      "cons": ["Cons (short strings)"]
    }}
  ]
}}

Rules:
- Populate "matches" with exactly 4 objects.
- Do NOT include keys other than: make, model, why_it_fits, pros, cons (and the top-level "matches").
- No ellipses, no placeholders like "...".
- Use double quotes for all strings/keys.
"""

    def parse_gemini_json(raw_text: str) -> dict:
        # Gemini sometimes wraps JSON in markdown fences or includes extra text.
        cleaned = raw_text.strip()
        cleaned = re.sub(r"```(?:json)?\s*([\s\S]*?)\s*```", r"\1", cleaned).strip()

        start = cleaned.find("{")
        end = cleaned.rfind("}")
        if start != -1 and end != -1 and end > start:
            cleaned = cleaned[start : end + 1].strip()

        try:
            return json.loads(cleaned)
        except json.JSONDecodeError:
            # Common repair: remove trailing commas before } or ].
            repaired = re.sub(r",\s*([}\]])", r"\1", cleaned)
            return json.loads(repaired)

    try:
        response = gemini_client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt,
            config=types.GenerateContentConfig(
                # Lower temperature helps the model stick to strict JSON output.
                temperature=0.2,
                max_output_tokens=2048,
            ),
        )
        raw = response.text.strip()

        return parse_gemini_json(raw)
    except json.JSONDecodeError as e:
        return {"error": f"Could not parse Gemini response: {e}", "raw": raw}
    except Exception as e:
        return {"error": str(e)}


# ── Page: Landing / Login ─────────────────────────────────────────────────────
def page_landing():
    st.markdown("## 🚗 CarMatch Finder")
    st.markdown(
        "**Find the car that's perfectly tuned to your life.**  \n"
        "Tell us your budget, lifestyle, and priorities — our AI will match you "
        "with the exact make and model you should drive next."
    )
    st.divider()

    col1, col2, col3 = st.columns([1, 2, 1])
    with col2:
        st.markdown("### Sign in to get started")
        with st.form("login_form"):
            username = st.text_input("Username", placeholder="Enter your name")
            password = st.text_input(
                "Password", type="password", placeholder="Any password works for demo"
            )
            submit = st.form_submit_button("Log In", use_container_width=True)

        if submit:
            if not username.strip():
                st.error("Please enter a username.")
            elif len(password) < 4:
                st.error("Password must be at least 4 characters.")
            else:
                st.session_state.logged_in = True
                st.session_state.username = username.strip()
                st.session_state.page = "preferences"
                st.rerun()

    st.divider()
    col_a, col_b, col_c = st.columns(3)
    with col_a:
        st.info("🤖 **AI-Powered**\nGemini AI analyzes your needs and matches you to the right car.")
    with col_b:
        st.info("🎯 **Personalized**\nBudget, style, use case, and priorities all factored in.")
    with col_c:
        st.info("⚡ **Instant Results**\nGet your top car recommendations in seconds.")


# ── Page: Preferences + Results ───────────────────────────────────────────────
def page_preferences():
    # Header with user info and logout
    col_title, col_user = st.columns([3, 1])
    with col_title:
        st.markdown("## 🚗 CarMatch Finder")
    with col_user:
        st.markdown(f"👤 **{st.session_state.username}**")
        if st.button("Log Out", use_container_width=True):
            st.session_state.logged_in = False
            st.session_state.username = ""
            st.session_state.results = None
            st.session_state.page = "landing"
            st.rerun()

    st.markdown("### Tell us what you're looking for")
    st.markdown("Fill in your preferences below and we'll find your perfect match.")

    with st.form("preferences_form"):
        col1, col2 = st.columns(2)

        with col1:
            budget = st.selectbox(
                "💰 Budget",
                options=["under_20k", "20k_40k", "40k_60k", "over_60k"],
                format_func=lambda x: {
                    "under_20k": "Under $20,000",
                    "20k_40k": "$20,000 – $40,000",
                    "40k_60k": "$40,000 – $60,000",
                    "over_60k": "Over $60,000",
                }[x],
                index=1,
            )

            body_style = st.selectbox(
                "🚘 Body Style",
                options=["sedan", "suv", "truck", "hatchback", "coupe", "convertible", "minivan"],
                format_func=lambda x: x.title(),
            )

            fuel_type = st.radio(
                "⛽ Fuel Type",
                options=["gasoline", "hybrid", "electric", "diesel"],
                format_func=lambda x: x.title(),
                horizontal=True,
            )

        with col2:
            primary_use = st.selectbox(
                "🛣️ Primary Use",
                options=["commuting", "family", "off_road", "performance", "hauling"],
                format_func=lambda x: x.replace("_", " ").title(),
            )

            passengers = st.radio(
                "👥 Passengers Needed",
                options=["2", "4", "5", "7_plus"],
                format_func=lambda x: "7+" if x == "7_plus" else x,
                horizontal=True,
            )

            st.markdown("**✅ What matters most to you?** *(pick up to 3)*")
            priority_options = {
                "fuel_economy": "⛽ Fuel Economy",
                "reliability": "🔧 Reliability",
                "performance": "🏎️ Performance",
                "luxury": "💎 Luxury",
                "cargo_space": "📦 Cargo Space",
            }

            priorities = []
            cols = st.columns(2)
            for i, (key, label) in enumerate(priority_options.items()):
                with cols[i % 2]:
                    if st.checkbox(label, key=f"prio_{key}"):
                        priorities.append(key)

        st.divider()
        submit = st.form_submit_button(
            "🔍 Find My Perfect Car", use_container_width=True, type="primary"
        )

    # Validate and submit
    if submit:
        if len(priorities) > 3:
            st.warning("Please select at most 3 priorities.")
        elif not gemini_client:
            st.error("Gemini API key is not configured. Please set GOOGLE_API_KEY.")
        else:
            preferences = {
                "budget": budget,
                "body_style": body_style,
                "fuel_type": fuel_type,
                "primary_use": primary_use,
                "passengers": passengers,
                "priorities": priorities,
            }
            with st.spinner("🤖 Gemini AI is finding your perfect match…"):
                result = match_cars_with_gemini(preferences)
            st.session_state.results = result
            st.rerun()

    # ── Results ───────────────────────────────────────────────────────────────
    if st.session_state.results:
        results = st.session_state.results

        if "error" in results:
            with st.expander("Raw Gemini response (debug)"):
                st.code(results.get("raw", ""), language="json")
            st.error(f"Something went wrong: {results['error']}")
            return

        st.divider()
        st.markdown("## 🏆 Your Car Matches")

        if results.get("summary"):
            st.info(f"💡 {results['summary']}")

        matches = results.get("matches", [])
        if not matches:
            st.warning("No matches found. Try adjusting your preferences.")
            return

        for i, car in enumerate(matches):
            # AI output is intentionally minimal (make/model/why/pros/cons).
            make = car.get("make", "")
            model = car.get("model", "")
            why = car.get("why_it_fits", "")
            pros = car.get("pros", [])
            cons = car.get("cons", [])

            medal = ["🥇", "🥈", "🥉", "🏅"][min(i, 3)]
            rank = i + 1

            with st.container(border=True):
                col_left, _ = st.columns([3, 1])
                with col_left:
                    st.markdown(f"### {medal} #{rank} — {make} {model}")

                    if why:
                        st.markdown(f"**🎯 Why it fits you:** {why}")

                    col_pros, col_cons = st.columns(2)
                    with col_pros:
                        if pros:
                            st.markdown("**✅ Pros**")
                            for p in pros:
                                st.markdown(f"- {p}")
                    with col_cons:
                        if cons:
                            st.markdown("**⚠️ Cons**")
                            for c in cons:
                                st.markdown(f"- {c}")

        st.divider()
        if st.button("🔄 Start Over with New Preferences"):
            st.session_state.results = None
            st.rerun()


# ── Router ────────────────────────────────────────────────────────────────────
if not st.session_state.logged_in:
    page_landing()
else:
    page_preferences()
