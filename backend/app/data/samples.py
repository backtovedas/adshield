"""Built-in sample advertisements. All brands and sellers are fictional."""

SAMPLES = [
    {
        "id": "genuine-seasonal-sale",
        "title": "Seasonal sale with clear terms",
        "category": "Fashion",
        "description": "Modest discount, matching prices, stated dates and returns.",
        "expected_risk": "low",
        "text": (
            "Winter Season Sale at UrbanThreads: 20% off on cotton sweaters from 10 December to 31 December.\n"
            "MRP ₹1,999, offer price ₹1,599 (inclusive of all taxes).\n"
            "Free delivery on orders above ₹999. 15-day easy returns.\n"
            "Full terms at urbanthreads.example/winter-sale."
        ),
    },
    {
        "id": "gadget-90-off",
        "title": "90% off smartwatch blast",
        "category": "Electronics",
        "description": "Extreme discount with countdown, low stock and live viewer count.",
        "expected_risk": "high",
        "text": (
            "MEGA BLAST SALE!!! 90% OFF on SmartX Ultra Watch!\n"
            "Was ₹9,999, now only ₹999!\n"
            "Hurry! Only 3 left in stock. Offer ends in 10 minutes.\n"
            "127 people are viewing this right now.\n"
            "India's No.1 smartwatch with lifetime warranty*. T&C apply."
        ),
    },
    {
        "id": "herbal-miracle",
        "title": "Miracle herbal capsules",
        "category": "Health",
        "description": "Cure and weight-loss promises, guarantee and testimonial.",
        "expected_risk": "high",
        "text": (
            "MiracleSlim Herbal Capsules: Lose 15 kg in 10 days without diet or exercise!\n"
            "100% natural, no side effects. Cures diabetes and thyroid permanently.\n"
            "Doctor recommended and clinically proven.\n"
            "100% guaranteed results or money back*.\n"
            "\"I lost 20 kg in 2 weeks!\" - Priya S."
        ),
    },
    {
        "id": "countdown-limited-stock",
        "title": "Flash deal countdown",
        "category": "Electronics",
        "description": "Ticking clock and scarcity messages, one plain price.",
        "expected_risk": "medium",
        "text": (
            "⚡ FLASH DEAL ⚡ Offer expires in 00:04:59!\n"
            "Only 2 left in stock! Last chance to buy.\n"
            "Hurry, hurry - selling fast! Don't miss out!\n"
            "SoundPod wireless earbuds at ₹499."
        ),
    },
    {
        "id": "hidden-charges",
        "title": "'Free' mixer with hidden charges",
        "category": "Home appliances",
        "description": "Free headline followed by fees, renewal and no refunds.",
        "expected_risk": "medium",
        "text": (
            "Get a FREE* Mixer Grinder with your ChefClub membership!\n"
            "Just pay ₹299 delivery & handling. Installation charges extra, plus GST.\n"
            "Effective price ₹0 after cashback. No returns, no refunds.\n"
            "Membership auto-renews at ₹499/month after the free trial. *T&C apply."
        ),
    },
    {
        "id": "transparent-unverified-seller",
        "title": "Clear specs, unproven seller claims",
        "category": "Electronics",
        "description": "Checkable specifications and terms, but the seller praises itself.",
        "expected_risk": "low",
        "text": (
            "NovaTab 11 tablet: 11-inch 2K display, 8 GB RAM, 128 GB storage, 8000 mAh battery.\n"
            "Price ₹18,999 inclusive of all taxes. 1-year manufacturer warranty and 7-day replacement.\n"
            "Free delivery. India's most trusted seller with over 1 lakh happy customers.\n"
            "100% genuine products."
        ),
    },
]
