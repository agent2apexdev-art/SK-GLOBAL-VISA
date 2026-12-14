from html import escape
from pathlib import Path
import re


ROOT = Path(r"F:\today\SK-Global-demo")
TEMPLATE = ROOT / "destination_study-in-australia.html"
DATA = {
    "usa": {
        "display": "USA",
        "headline": "the USA",
        "adjective": "American",
        "form_country": "United States",
        "currency": "USD",
        "image": "assets/photos/dest-usa.jpeg",
        "alt": "Study destination view in the United States",
        "hero": "Explore a broad range of colleges, universities and study environments across the United States. Course choices, entry criteria and learning experiences differ by institution, so compare options carefully and confirm details with your chosen school.",
        "reasons": [
            "A wide range of institution types and study options",
            "Flexible programme structures at some universities",
            "Research and practical learning opportunities",
            "Many subject areas to explore",
            "An international campus experience",
        ],
        "courses": ["Business", "Computer Science", "Engineering", "Health Sciences", "Data Science", "Social Sciences"],
        "universities": ["Arizona State University", "University of Texas at Dallas", "University of Central Florida", "University of South Florida", "Northeastern University", "Purdue University", "Ask our counsellors", "Ask our counsellors", "Ask our counsellors"],
        "requirements_intro": "Admission requirements depend on the institution, programme and level of study. English-language evidence and other application materials may be required; confirm the current criteria with each school.",
        "visa_intro": "The student-visa category and documents depend on the programme and school. Ask our counsellors to confirm the appropriate U.S. visa route and current official application checklist.",
        "visa_note": "Visa categories, school eligibility and supporting-document rules can change. Confirm your circumstances and current requirements with the U.S. authorities before applying.",
        "work": "Post-study work options depend on visa status, programme eligibility and current U.S. immigration rules. Ask our counsellors to confirm the available route and conditions for your situation.",
        "university_note": "Names carried forward from the existing destination page; verify current institutional status and programme availability with the institution.",
        "source_status": "Official U.S. government pages were not accessible during the quick lookup; exact visa details and current institution listings need confirmation.",
    },
    "uk": {
        "display": "UK",
        "headline": "the UK",
        "adjective": "UK",
        "form_country": "United Kingdom",
        "currency": "GBP",
        "image": "assets/photos/dest-uk.jpg",
        "alt": "Study destination view in the United Kingdom",
        "hero": "Compare universities and study options across the United Kingdom. Course structures, entry criteria and application requirements vary by provider and programme, so check the details with your chosen institution before applying.",
        "reasons": [
            "A wide range of universities and subject areas",
            "Options for taught and research-based study",
            "International learning communities",
            "Specialist programmes at different study levels",
            "A study experience shaped by each institution",
        ],
        "courses": ["Business and Management", "Law", "Engineering", "Computing", "Health and Life Sciences", "Creative Industries"],
        "universities": ["University of Manchester", "University of Leeds", "University of Birmingham", "University of Glasgow", "Coventry University", "University of Sheffield", "Ask our counsellors", "Ask our counsellors", "Ask our counsellors"],
        "requirements_intro": "Entry and English-language requirements are set by the university and course. Review the current course page and confirm the documents needed for your chosen programme.",
        "visa_intro": "The UK Student visa is for eligible students who have an offer from a licensed student sponsor. Check the current GOV.UK rules, including eligibility and evidence requirements, before applying.",
        "visa_note": "Visa eligibility and supporting evidence depend on your course and circumstances. Refer to current GOV.UK guidance and ask our counsellors if you need help interpreting the checklist.",
        "work": "Post-study options depend on current UK immigration rules and individual eligibility. Check GOV.UK guidance for the latest route, duration and conditions, or ask our counsellors to help you review them.",
        "university_note": "Names carried forward from the existing destination page; verify current institutional status and programme availability with the institution.",
        "source_status": "Student visa overview confirmed on GOV.UK; current tuition, living-cost figures and the complete institution list were not confirmed.",
    },
    "canada": {
        "display": "Canada",
        "headline": "Canada",
        "adjective": "Canadian",
        "form_country": "Canada",
        "currency": "CAD",
        "image": "assets/photos/dest-canada.jpeg",
        "alt": "Study destination view in Canada",
        "hero": "Explore study options at Canadian universities and colleges. Programme availability, admission requirements and learning formats vary by institution, so review the course information and confirm your plans directly with the school.",
        "reasons": [
            "University and college pathways across many fields",
            "Options for English- and French-language study",
            "Practical learning opportunities at selected institutions",
            "A broad range of programme and campus settings",
            "An international study experience",
        ],
        "courses": ["Engineering", "Computer Science", "Business", "Health Sciences", "Natural Resources", "Media and Design"],
        "universities": ["University of Toronto", "University of British Columbia", "McMaster University", "University of Waterloo", "York University", "Toronto Metropolitan University", "Ask our counsellors", "Ask our counsellors", "Ask our counsellors"],
        "requirements_intro": "Universities and colleges set their own admission and language requirements. Confirm the academic qualifications, accepted language evidence and application documents for your selected programme.",
        "visa_intro": "Most international students need a Canadian study permit to study at a designated learning institution. Check the current Immigration, Refugees and Citizenship Canada (IRCC) instructions and document checklist.",
        "visa_note": "Study-permit requirements depend on your institution, programme and circumstances. Confirm current IRCC rules before applying.",
        "work": "Post-study work permission depends on current Canadian immigration rules and individual eligibility. Ask our counsellors to confirm whether your programme may qualify and what requirements apply.",
        "university_note": "Names carried forward from the existing destination page; verify current institutional status and programme availability with the institution.",
        "source_status": "Study-permit overview confirmed on Canada.ca; current tuition, living-cost figures and the complete institution list were not confirmed.",
    },
    "cyprus": {
        "display": "Cyprus",
        "headline": "Cyprus",
        "adjective": "Cypriot",
        "form_country": "Cyprus",
        "currency": "EUR",
        "image": "assets/photos/dest-cyprus.jpeg",
        "alt": "Study destination view in Cyprus",
        "hero": "Explore higher-education options in Cyprus and compare programmes offered by different institutions. Course availability, language of instruction and entry criteria vary, so confirm the details with your chosen provider.",
        "reasons": [
            "A choice of public and private institutions",
            "Programmes across a range of subject areas",
            "Options with different languages of instruction",
            "Study settings across the island",
            "An international learning environment",
        ],
        "courses": ["Business", "Hospitality and Tourism", "Shipping", "Computer Science", "Engineering", "Health Sciences"],
        "universities": ["University of Cyprus", "University of Nicosia", "European University Cyprus", "Frederick University", "Cyprus University of Technology", "Neapolis University Pafos", "Ask our counsellors", "Ask our counsellors", "Ask our counsellors"],
        "requirements_intro": "Admission requirements depend on the institution, study level and programme. Confirm academic qualifications, language evidence and application documents directly with the provider.",
        "visa_intro": "Entry and study-residence requirements depend on your nationality, course and length of stay. Ask our counsellors to confirm the current official route and documents for your circumstances.",
        "visa_note": "Immigration requirements can differ by nationality and course duration. Confirm current guidance with the responsible Cyprus authority before applying.",
        "work": "Any post-study work permission depends on current immigration rules and your individual status. Ask our counsellors to confirm current options with the relevant authority.",
        "university_note": "Names carried forward from the existing destination page; verify current institutional status and programme availability with the institution.",
        "source_status": "Official Cyprus pages were not accessible during the quick lookup; visa details, costs and the complete institution list need confirmation.",
    },
    "hungary": {
        "display": "Hungary",
        "headline": "Hungary",
        "adjective": "Hungarian",
        "form_country": "Hungary",
        "currency": "HUF",
        "image": "assets/photos/dest-hungary.jpg",
        "alt": "Study destination view in Hungary",
        "hero": "Compare higher-education programmes offered in Hungary. Entry requirements, language of instruction and course availability vary by institution and subject, so confirm the current details with your chosen university.",
        "reasons": [
            "Study options across a range of academic fields",
            "Programmes with different languages of instruction",
            "Public and private higher-education institutions",
            "Scholarship options with separate eligibility criteria",
            "A study experience in Central Europe",
        ],
        "courses": ["Medicine", "Dentistry", "Pharmacy", "Engineering", "Business", "Computer Science"],
        "universities": ["University of Debrecen", "Semmelweis University", "University of Szeged", "Eötvös Loránd University", "Budapest University of Technology and Economics", "Corvinus University of Budapest", "Ask our counsellors", "Ask our counsellors", "Ask our counsellors"],
        "requirements_intro": "Entry criteria depend on the institution and programme; some subjects may have additional assessments. Confirm academic qualifications, language requirements and documents with the university.",
        "visa_intro": "Study-related entry and residence requirements depend on your nationality, course and length of stay. Ask our counsellors to confirm the current official route and required documents.",
        "visa_note": "Residence and visa rules can change and may depend on your personal circumstances. Confirm current requirements with the Hungarian authorities before applying.",
        "work": "Post-study work permission depends on current residence and employment rules and your individual circumstances. Ask our counsellors to confirm current options with the relevant authority.",
        "university_note": "Names carried forward from the existing destination page; verify current institutional status and programme availability with the institution.",
        "source_status": "Official Hungarian pages were not accessible during the quick lookup; visa details, costs and the complete institution list need confirmation.",
    },
    "malaysia": {
        "display": "Malaysia",
        "headline": "Malaysia",
        "adjective": "Malaysian",
        "form_country": "Malaysia",
        "currency": "MYR",
        "image": "assets/photos/dest-malaysia.jpg",
        "alt": "Study destination view in Malaysia",
        "hero": "Compare Malaysian higher-education options and course structures across different institutions. Entry requirements, teaching arrangements and programme availability vary, so confirm details directly with your chosen provider.",
        "reasons": [
            "A range of public and private institutions",
            "Programmes across many subject areas",
            "Different campus and study arrangements",
            "A multicultural learning environment",
            "Options to explore study in Southeast Asia",
        ],
        "courses": ["Business", "Engineering", "Information Technology", "Hospitality and Tourism", "Health Sciences", "Design and Media"],
        "universities": ["Universiti Malaya", "Universiti Putra Malaysia", "Universiti Kebangsaan Malaysia", "Taylor's University", "Sunway University", "Monash University Malaysia", "Ask our counsellors", "Ask our counsellors", "Ask our counsellors"],
        "requirements_intro": "Admission and English-language requirements are set by each institution and programme. Confirm the current academic criteria, accepted evidence and application documents with your provider.",
        "visa_intro": "Study-visit and student-pass procedures depend on the course and applicant. Ask our counsellors to confirm the current official process and documents before applying.",
        "visa_note": "Student-pass and entry procedures may change. Confirm the current requirements with the relevant Malaysian authority and your institution.",
        "work": "Post-study work options depend on current Malaysian immigration rules and individual eligibility. Ask our counsellors to confirm whether any route applies to your circumstances.",
        "university_note": "Names carried forward from the existing destination page; verify current institutional status and programme availability with the institution.",
        "source_status": "The Ministry of Higher Education page did not expose a directory and the visa source was unavailable; current costs and immigration details remain unconfirmed.",
    },
    "malta": {
        "display": "Malta",
        "headline": "Malta",
        "adjective": "Maltese",
        "form_country": "Malta",
        "currency": "EUR",
        "image": "assets/photos/dest-malta.jpg",
        "alt": "Study destination view in Malta",
        "hero": "Explore study options in Malta and compare the programmes available from different providers. Course availability, entry criteria and language requirements vary by institution, so confirm details before applying.",
        "reasons": [
            "Study options across different subject areas",
            "Institutions with varied programme formats",
            "English-language course options at selected providers",
            "A compact international study setting",
            "Programmes with institution-specific entry criteria",
        ],
        "courses": ["Business and Management", "Tourism and Hospitality", "Information Technology", "Finance", "Health and Social Care", "Maritime Studies"],
        "universities": ["University of Malta", "MCAST (Malta College of Arts, Science and Technology)", "American University of Malta", "Institute of Tourism Studies", "Ask our counsellors", "Ask our counsellors", "Ask our counsellors", "Ask our counsellors", "Ask our counsellors"],
        "requirements_intro": "The choice of institutions and programmes is provider-specific. Confirm that your selected course and level are available and review its current academic and language requirements.",
        "visa_intro": "Entry and study-residence requirements depend on nationality, course length and personal circumstances. Ask our counsellors to confirm the current official route and document checklist.",
        "visa_note": "Visa and residence requirements may change. Confirm the latest instructions with the Maltese authorities before applying.",
        "work": "Post-study work permission depends on current Maltese immigration rules and individual eligibility. Ask our counsellors to confirm the applicable route and conditions.",
        "university_note": "Names carried forward from the existing destination page; verify current institutional status and programme availability with the institution.",
        "source_status": "Official Malta immigration and higher-education pages were unavailable during the quick lookup; current costs and visa details remain unconfirmed.",
    },
    "china": {
        "display": "China",
        "headline": "China",
        "adjective": "Chinese",
        "form_country": "China",
        "currency": "CNY",
        "image": "assets/photos/dest-china.jpg",
        "alt": "Study destination view in China",
        "hero": "Explore study possibilities in China and compare programme details directly with institutions. Course availability, language of instruction, entry criteria and application documents differ by university and programme.",
        "reasons": [
            "A broad range of institutions and study fields",
            "Programmes with different languages of instruction",
            "Academic and cultural learning opportunities",
            "Course structures that vary by university",
            "An international study experience in East Asia",
        ],
        "courses": ["Ask our counsellors", "Ask our counsellors", "Ask our counsellors", "Ask our counsellors", "Ask our counsellors", "Ask our counsellors"],
        "universities": ["Ask our counsellors", "Ask our counsellors", "Ask our counsellors", "Ask our counsellors", "Ask our counsellors", "Ask our counsellors", "Ask our counsellors", "Ask our counsellors", "Ask our counsellors"],
        "requirements_intro": "Admission and language requirements vary by institution and programme. Ask our counsellors to help confirm current course options, entry criteria and application documents with the university.",
        "visa_intro": "Study-entry and residence requirements depend on your course, nationality and length of stay. Ask our counsellors to confirm the current official visa category and application documents.",
        "visa_note": "Visa categories and residence rules can change. Confirm the current requirements with the Chinese authorities and your institution before applying.",
        "work": "Post-study work permission depends on current immigration rules and individual eligibility. Ask our counsellors to confirm current options with the relevant authority.",
        "university_note": "Institution names were not confirmed from an accessible official directory; ask our counsellors for a current verified shortlist.",
        "source_status": "Official China visa and university-directory pages were inaccessible during the quick lookup; course options, institution names, costs and visa details remain unconfirmed.",
    },
}


def university_cards(names):
    cards = []
    for name in names:
        cards.append(
            '<div class="destination-guide-university"><span class="destination-guide-university-icon"><img src="assets/icons/icon-offices.svg" alt=""/></span><span>'
            + escape(name)
            + "</span></div>"
        )
    return "\n          ".join(cards)


def reasons_list(items):
    return "\n          ".join(
        '<li class="destination-guide-reason"><span class="destination-guide-reason-circle">'
        + str(index)
        + "</span><span>"
        + escape(item)
        + "</span></li>"
        for index, item in enumerate(items, 1)
    )


def course_pills(items):
    return "\n          ".join(
        '<li class="destination-guide-course-pill"><span class="destination-guide-course-dot"></span>'
        + escape(item)
        + "</li>"
        for item in items
    )


def intake_cards():
    cards = [
        ("Main intake", "Main Intake", "The primary entry period varies by university and course. Ask our counsellors to confirm current dates."),
        ("Additional intake", "Additional Intake", "Some institutions offer other entry dates. Availability varies by programme and provider."),
        ("Other entry dates", "Other Entry Dates", "Course start dates and application deadlines vary. Confirm the schedule with your chosen institution."),
    ]
    return "\n          ".join(
        '<article class="destination-guide-intake"><span class="destination-guide-date-pill"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 9h18"/></svg>'
        + escape(label)
        + "</span><h3>"
        + escape(title)
        + "</h3><p>"
        + escape(description)
        + "</p></article>"
        for label, title, description in cards
    )


def visa_section(data):
    left = [
        "Valid passport",
        "Academic certificates and transcripts",
        "Admission or enrolment evidence, where required",
        "Financial evidence, if required",
        "Biometrics, where applicable",
    ]
    right = [
        "English-language evidence, if required",
        "Health or character documents, if required",
        "Course and institution details",
        "Photographs or application forms, if required",
    ]

    def checklist(items):
        return '<ul class="australia-checklist">' + "".join(
            "<li>" + escape(item) + "</li>" for item in items
        ) + "</ul>"

    return (
        '<div class="australia-subsection">\n'
        '          <h3 class="australia-subheading" id="australia-visa-heading"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h13l3 3v13H4z"/><path d="M14 4v4h6M8 12h8M8 16h8"/></svg>Visa Requirements</h3>\n'
        '          <div class="australia-visa-card">\n'
        "            <p>" + escape(data["visa_intro"]) + "</p>\n"
        '            <h4 class="australia-doc-heading">Documents may include:</h4>\n'
        '            <div class="australia-doc-grid">' + checklist(left) + checklist(right) + "</div>\n"
        '            <div class="destination-guide-notice">' + escape(data["visa_note"]) + "</div>\n"
        "          </div>\n"
        "        </div>"
    )


def cost_section(country, data):
    currency = escape(data["currency"])
    return (
        '<section id="guide-cost" data-destination-guide-section class="destination-guide-section">\n'
        '      <div class="destination-guide-content">\n'
        '        <h2 class="destination-guide-section-title">Cost of Studying in ' + escape(country) + "</h2>\n"
        '        <div class="australia-subsection">\n'
        '          <h3 class="australia-subheading"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m2 8 10-5 10 5-10 5L2 8Z"/><path d="M6 10v5c3.5 2.5 8.5 2.5 12 0v-5M22 8v6"/></svg>Tuition Fees</h3>\n'
        '          <p class="australia-cost-intro">Tuition fees are set by each institution and programme. Figures are not listed here because current costs have not been confirmed; ask our counsellors for guidance in ' + currency + ".</p>\n"
        '          <div class="destination-guide-tuition-grid">\n'
        '            <article class="destination-guide-tuition"><span class="australia-cost-label">Undergraduate (UG)</span><strong class="australia-tuition-value">' + currency + " &mdash; Ask our counsellors</strong></article>\n"
        '            <article class="destination-guide-tuition"><span class="australia-cost-label">Postgraduate (PG)</span><strong class="australia-tuition-value">' + currency + " &mdash; Ask our counsellors</strong></article>\n"
        '            <article class="destination-guide-tuition"><span class="australia-cost-label">MBA</span><strong class="australia-tuition-value">' + currency + " &mdash; Ask our counsellors</strong></article>\n"
        "          </div>\n"
        "        </div>\n"
        '        <div class="destination-guide-living" id="australia-living-cost">\n'
        '          <h3 class="destination-guide-card-title">Living Cost</h3>\n'
        "          <p>Living costs depend on the city, accommodation and personal circumstances. Ask our counsellors for a current budget guide; no unverified estimate is shown.</p>\n"
        '          <div class="destination-guide-living-chips"><span class="destination-guide-living-chip">Accommodation &amp; Food</span><span class="destination-guide-living-chip">Transportation &amp; Personal Expenses</span><span class="destination-guide-living-chip">Health Insurance, Utilities &amp; Other Costs</span></div>\n'
        '          <div class="destination-guide-key-figure"><span>Living Cost Guidance</span><strong>Ask our counsellors</strong></div>\n'
        "        </div>\n"
        "      </div>\n"
        "    </section>"
    )


def university_section(country, data):
    return (
        '<section id="guide-universities" data-destination-guide-section class="destination-guide-section">\n'
        '      <div class="destination-guide-content">\n'
        '        <h2 class="destination-guide-section-title">Universities in ' + escape(country) + "</h2>\n"
        '        <div class="destination-guide-university-grid">\n          '
        + university_cards(data["universities"])
        + '\n        </div>\n'
        '        <p class="australia-university-note">'
        + escape(data["university_note"])
        + "</p>\n"
        "      </div>\n"
        "    </section>"
    )


def work_section(country, data):
    return (
        '<section id="guide-work" data-destination-guide-section class="destination-guide-section">\n'
        '      <div class="destination-guide-content">\n'
        '        <h2 class="destination-guide-section-title">Post-Study Work Opportunities in ' + escape(country) + "</h2>\n"
        '        <div class="destination-guide-work-card"><p>' + escape(data["work"]) + "</p></div>\n"
        "      </div>\n"
        "    </section>"
    )


def set_country_picker(main, selected):
    countries = [
        ("Australia", "Australia"),
        ("Canada", "Canada"),
        ("United Kingdom", "United Kingdom"),
        ("United States", "United States"),
        ("Cyprus", "Cyprus"),
        ("Hungary", "Hungary"),
        ("Malaysia", "Malaysia"),
        ("Malta", "Malta"),
        ("China", "China"),
        ("Other", "Other"),
    ]
    options = "".join(
        '<button type="button" role="option" data-country-value="' + escape(value, quote=True) + '">'
        + escape(label)
        + "</button>"
        for value, label in countries
    )
    select_options = '<option value="">Choose a country</option>' + "".join(
        '<option value="' + escape(value, quote=True) + '"' + (" selected" if value == selected else "") + ">"
        + escape(label)
        + "</option>"
        for value, label in countries
    )
    pattern = re.compile(
        r'<div class="australia-country-options" data-country-options role="listbox" aria-label="Countries" hidden>.*?</div>'
        r'<select class="australia-country-native" name="country" required aria-label="Country" tabindex="-1">.*?</select>',
        re.DOTALL,
    )
    replacement = (
        '<div class="australia-country-options" data-country-options role="listbox" aria-label="Countries" hidden>'
        + options
        + '</div><select class="australia-country-native" name="country" required aria-label="Country" tabindex="-1">'
        + select_options
        + "</select>"
    )
    updated, count = pattern.subn(replacement, main, count=1)
    if count != 1:
        raise RuntimeError("Country picker template was not found exactly once.")
    updated = re.sub(
        r'(<span class="australia-country-chip" data-country-chip>).*?(</span>)',
        r"\g<1>" + escape(selected) + r"\g<2>",
        updated,
        count=1,
        flags=re.DOTALL,
    )
    updated = re.sub(
        r'aria-label="Remove [^"]+"',
        'aria-label="Remove ' + escape(selected, quote=True) + '"',
        updated,
        count=1,
    )
    return updated


def build_page(template, key, data):
    country = data["display"]
    title = "Study in " + country + " | SK Global Visa Centre"
    prefix, remainder = template.split('<main class="australia-guide-page">', 1)
    main, suffix = remainder.split("</main>", 1)
    prefix = prefix.replace(
        "bg-red-50 text-brand font-medium\" href=\"destination_study-in-australia.html\"",
        "text-gray-700 hover:bg-gray-50 hover:text-brand\" href=\"destination_study-in-australia.html\"",
    )
    for original in ("<title>Study in Australia | SK Global Visa Centre</title>",
                     '<meta property="og:title" content="Study in Australia | SK Global Visa Centre"/>',
                     '<meta name="twitter:title" content="Study in Australia | SK Global Visa Centre"/>'):
        prefix = prefix.replace(original, original.replace("Study in Australia | SK Global Visa Centre", title))

    main = main.replace(
        "Australia is a popular destination for students because it offers high-quality education, globally recognised degrees, and excellent research opportunities. Australian universities provide a wide range of English-taught programmes and practical, industry-focused learning. Students can also access scholarships and financial support, while the country's multicultural environment offers valuable international exposure. Eligible graduates may also have opportunities to work in Australia after completing their studies, gaining professional experience and building global career networks.",
        data["hero"],
    )
    main = '<main class="australia-guide-page">' + main
    main = main.replace("Australian", data["adjective"]).replace("Australia", country)
    main = main.replace(
        'src="assets/photos/dest-australia.jpeg" alt="Sydney Harbour and the Opera House"',
        'src="' + data["image"] + '" alt="' + escape(data["alt"], quote=True) + '"',
    )
    main = main.replace("Why Study in " + country + "?", "Why Study in " + data["headline"] + "?")
    main = main.replace("Study in " + country + ": A Complete Guide", "Study in " + data["headline"] + ": A Complete Guide")
    main = main.replace(
        "Most " + data["adjective"] + " universities teach in English, so international students are generally asked to demonstrate English language proficiency. Requirements depend on the university, qualification level and chosen programme.",
        data["requirements_intro"],
    )
    main = main.replace(
        '<main class="australia-guide-page">',
        '<main class="australia-guide-page" data-destination-country="' + escape(country, quote=True) + '">',
    )
    main = re.sub(
        r'<ol class="destination-guide-reasons">.*?</ol>',
        '<ol class="destination-guide-reasons">\n          ' + reasons_list(data["reasons"]) + "\n        </ol>",
        main,
        count=1,
        flags=re.DOTALL,
    )
    main = re.sub(
        r'<ul class="australia-course-list">.*?</ul>',
        '<ul class="australia-course-list">\n          ' + course_pills(data["courses"]) + "\n        </ul>",
        main,
        count=1,
        flags=re.DOTALL,
    )
    main = re.sub(
        r'<p class="destination-guide-intro australia-requirements-intro">.*?</p>',
        '<p class="destination-guide-intro australia-requirements-intro">' + escape(data["requirements_intro"]) + "</p>",
        main,
        count=1,
        flags=re.DOTALL,
    )
    main = re.sub(
        r'<strong class="australia-score-value">.*?</strong>',
        '<strong class="australia-score-value">Varies by university</strong>',
        main,
        count=3,
        flags=re.DOTALL,
    )
    main = re.sub(
        r'<div class="destination-guide-notice">Scores vary by university.*?</div>',
        '<div class="destination-guide-notice">Accepted tests and minimum scores vary by university, course and study level. Ask our counsellors to confirm which evidence is accepted for your programme.</div>',
        main,
        count=1,
        flags=re.DOTALL,
    )

    visa_start = main.index('        <div class="australia-subsection">\n          <h3 class="australia-subheading" id="australia-visa-heading"')
    intake_start = main.index('<section id="guide-intakes"', visa_start)
    main = main[:visa_start] + visa_section(data) + "\n      </div>\n    </section>\n\n    " + main[intake_start:]
    main = re.sub(
        r'<div class="destination-guide-intake-grid">.*?</div>',
        '<div class="destination-guide-intake-grid">\n          ' + intake_cards() + "\n        </div>",
        main,
        count=1,
        flags=re.DOTALL,
    )

    cost_start = main.index('<section id="guide-cost"')
    university_start = main.index('<section id="guide-universities"', cost_start)
    main = main[:cost_start] + cost_section(country, data) + "\n\n    " + main[university_start:]
    university_start = main.index('<section id="guide-universities"')
    work_start = main.index('<section id="guide-work"', university_start)
    main = main[:university_start] + university_section(country, data) + "\n\n    " + main[work_start:]
    work_start = main.index('<section id="guide-work"')
    contact_start = main.index('<section class="australia-contact-band"', work_start)
    main = main[:work_start] + work_section(country, data) + "\n  </div>\n\n  " + main[contact_start:]

    main = set_country_picker(main, data["form_country"])
    return prefix + main + "</main>" + suffix


def update_china_links(html):
    anchor_pattern = re.compile(r"<a\b[^>]*>[\s\S]*?</a>", re.IGNORECASE)

    def replace_anchor(match):
        anchor = match.group(0)
        text = re.sub(r"<[^>]*>", " ", anchor)
        text = re.sub(r"\s+", " ", text).strip()
        if "China" not in text:
            return anchor
        return re.sub(
            r'(\bhref=")destination\.html(")',
            r'\1destination_study-in-china.html\2',
            anchor,
            count=1,
            flags=re.IGNORECASE,
        )

    return anchor_pattern.sub(replace_anchor, html)


def main():
    if not TEMPLATE.is_file():
        raise FileNotFoundError(TEMPLATE)
    template = TEMPLATE.read_text(encoding="utf-8")
    outputs = {}
    for key, data in DATA.items():
        output_name = (
            "destination_study-in-cyprus-295316.html"
            if key == "cyprus"
            else "destination_study-in-" + key + ".html"
        )
        output_path = ROOT / output_name
        outputs[output_path] = build_page(template, key, data)

    for path, content in outputs.items():
        path.write_text(update_china_links(content), encoding="utf-8")

    for path in ROOT.glob("*.html"):
        if path.name == TEMPLATE.name or path in outputs:
            continue
        original = path.read_text(encoding="utf-8")
        updated = update_china_links(original)
        if updated != original:
            path.write_text(updated, encoding="utf-8")

    print("Generated " + str(len(outputs)) + " country pages.")
    print("Updated China links outside the protected Australia page.")


if __name__ == "__main__":
    main()
