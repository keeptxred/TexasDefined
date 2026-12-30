import type { PrioritySearchPageData } from "@/components/editorial/PrioritySearchPage";

export const PUBLIC_SERVICE_PRIORITY_SEARCH_PAGES: Record<string, PrioritySearchPageData> = {
  "track-texas-drivers-license": {
    eyebrow: "Texas driving",
    title: "How to Track Your Texas Driver License or ID Card",
    intro: "Use the official Texas DPS mailing-status system to check whether a newly issued, renewed or replaced driver license or identification card is still being processed or has been mailed.",
    updated: "December 30, 2026",
    quickAnswer: "Texas DPS says a driver license or ID card usually takes two to three weeks from the transaction date to be mailed. Use the official DPS 'Where's my Driver License or ID card?' status tool to check your card rather than a third-party tracker.",
    sections: [
      {
        heading: "Use the official DPS card-status tool",
        paragraphs: ["Texas Department of Public Safety provides a dedicated mailing-status lookup for driver licenses and identification cards. The lookup requests an eight-digit Texas driver license or ID number and the date of birth in MMDDYYYY format; TexasDefined does not collect that information."],
        links: [{ label: "Open official DPS card status lookup", href: "https://www.dps.texas.gov/apps/DriverLicense/DLSearch/dLStatus.aspx", external: true }, { label: "DPS: Where's my Driver License or ID card?", href: "https://www.dps.texas.gov/section/driver-license/wheres-my-driver-license-or-id-card", external: true }],
      },
      {
        heading: "How long a Texas license normally takes",
        paragraphs: ["DPS says it usually takes two to three weeks from the date of the transaction for a driver license or identification card to be mailed. A temporary driver license may be issued while the permanent card is being produced, depending on the transaction."],
        links: [{ label: "DPS driver-license information", href: "https://www.dps.texas.gov/section/driver-license", external: true }],
      },
      {
        heading: "If the card has not arrived",
        paragraphs: ["Check the official status first. If the automated system does not resolve the problem, follow the DPS customer-service instructions shown on the status page. Do not enter driver-license numbers, dates of birth or other identity information into an unofficial tracking website."],
        links: [{ label: "Texas driver-license guide", href: "/texas-drivers-license" }],
      },
      {
        "heading": "What you need for the DPS lookup",
        "paragraphs": [
          "Open DPS's official card-status page, which leads to a government lookup. The lookup asks for details matching your existing driver license or identification record. Have the card number and date of birth ready if you already have them. Do not submit that information to TexasDefined or a search-engine advertisement pretending to be the DPS portal.",
          "The status lookup concerns production and delivery of a card after an accepted transaction. It cannot answer whether your driving privilege is valid or substitute for a separate eligibility, suspension or renewal inquiry."
        ],
        "links": [
          {
            "label": "Official DPS card-status page",
            "href": "https://www.dps.texas.gov/section/driver-license/wheres-my-driver-license-or-id-card",
            "external": true
          },
          {
            "label": "DPS driver license services",
            "href": "https://www.dps.texas.gov/section/driver-license",
            "external": true
          }
        ]
      },
      {
        "heading": "What to do when the system shows no result or the card is overdue",
        "paragraphs": [
          "First check the eight-digit credential number and date of birth against the DPS record. If you renewed recently, keep the transaction confirmation and any temporary card available while processing continues. Do not submit a second paid renewal just because the card has not arrived.",
          "DPS says mailing ordinarily takes two to three weeks. When the lookup cannot resolve the issue, use the official driver-license Customer Service contact; DPS asks people who use email support to allow four to five working days for a response. Have your transaction date and reference documents ready, but share sensitive identification only through the official secure government channel. If you have moved since the transaction, ask DPS how to correct the address rather than assuming the postal service will forward the card."
        ],
        "links": [
          {
            "label": "Official DPS driver-license Customer Service",
            "href": "https://www.dps.texas.gov/section/driver-license/contact-us",
            "external": true
          },
          {
            "label": "Texas driver license transactions",
            "href": "/texas-drivers-license",
            "external": false
          }
        ]
      },
      {
        heading: "Choose your next step based on your transaction",
        paragraphs: [
          "The two-to-three-week DPS estimate is for mailing, not guaranteed doorstep delivery. Count from the transaction, not from the day you booked an appointment. Do not interpret a missing result as proof that a credential was denied.",
          "If you are a first-time applicant without the number requested by the tool, contact DPS using the instructions on the official status page. A pending card and an unresolved driving-privilege problem need separate inquiries."
        ],
        table: {
          caption: "Card status decisions",
          columns: ["Situation", "Next action", "Keep ready"],
          rows: [
            ["Transaction completed recently", "Check the official lookup; allow normal mailing time", "Transaction date and temporary credential, if issued"],
            ["Tool cannot find your record", "Verify the number and birth date; follow DPS contact instructions", "Transaction confirmation"],
            ["Mailing timeframe passed or mail is missing", "Check status first, then contact DPS; ask about address correction if you moved", "Transaction date and address on file"],
            ["Question about driving eligibility", "Use the separate official DPS eligibility service; mailing status is not eligibility", "Official notices and license record"]
          ]
        },
        links: [{ label: "Texas.gov: driver-license eligibility and reinstatement", href: "https://www.texas.gov/government-information/service/driver-license-eligibility-and-reinstatement", external: true }, { label: "DPS driver license services", href: "https://www.dps.texas.gov/section/driver-license", external: true }]
      },
    ],
    related: [{ label: "Texas driver license", href: "/texas-drivers-license" }, { label: "Texas by Texas (TxT)", href: "/texas-by-texas-txt" }, { label: "Texas DMV", href: "/texas-dmv" }, { label: "Moving to Texas", href: "/moving-to-texas" }],
    faq: [
      { question: "When does DPS usually mail a Texas driver license?", answer: "Texas DPS says it usually takes two to three weeks from the transaction date for a driver license or ID card to be mailed." },
      { question: "Can TexasDefined track my license for me?", answer: "No. Use the official DPS mailing-status tool. TexasDefined does not collect driver-license numbers, dates of birth or other identity information for this purpose." },
      { question: "Does a mailed card mean I am eligible to drive?", answer: "No. Mailing status is a separate check. Verify your driving eligibility with the official Texas.gov DPS driver-license eligibility and reinstatement service; it handles status and applicable reinstatement fees." },
      { question: "Does TxDMV track driver licenses?", answer: "No. Texas DPS issues driver licenses and state ID cards. TxDMV handles vehicle titles and registration." },
    ],
  },

  "texas-by-texas-txt": {
    eyebrow: "Texas services",
    title: "What Is Texas by Texas (TxT)?",
    intro: "Texas by Texas, usually called TxT, is the State of Texas account for completing supported government transactions, managing linked services and receiving reminders from one dashboard.",
    updated: "December 17, 2026",
    quickAnswer: "TxT is the State of Texas government's official digital assistant and account system. Texas.gov currently lists services including eligible driver license and ID transactions, vehicle-registration renewal, boat-registration services and additional participating-agency transactions.",
    sections: [
      {
        heading: "What TxT actually is",
        paragraphs: ["Texas.gov describes TxT as an official account for Texas government services. It is designed to let a user sign in once, link supported licenses and registrations, receive reminders and complete eligible transactions through a personalized dashboard."],
        links: [{ label: "Official Texas.gov TxT guide", href: "https://www.texas.gov/texas-by-texas/", external: true }],
      },
      {
        heading: "What you can currently do in TxT",
        paragraphs: ["Texas.gov currently lists driver license and ID renewal, replacement and address changes; certain driver-license upgrades; personal vehicle-registration renewal; and selected services from other participating agencies. Available services can expand, so the official TxT page is the current source of truth."],
        links: [{ label: "Texas.gov driver services", href: "https://www.texas.gov/driver-services/", external: true }],
      },
      {
        heading: "What you need to create an account",
        paragraphs: ["Texas.gov says applicants need a personal email address, mobile phone number and Social Security number for identity verification. Adults age 18 or older without a current Texas DL or ID may be able to create an account, but cannot access DPS or TxDMV services until they link a current eligible Texas credential. For applicants with a current DL or ID, have the audit (DD) number ready."],
        links: [{ label: "Texas.gov account requirements", href: "https://www.texas.gov/help-support/frequently-asked-question/what-information-do-i-need-create-txt-account", external: true }, { label: "Texas.gov: accounts without a Texas DL or ID", href: "https://www.texas.gov/help-support/frequently-asked-question/i-dont-have-texas-dl-or-id-can-i-still-create-txt-account", external: true }],
      },
      {
        "heading": "Which transactions belong in TxT?",
        "paragraphs": [
          "Texas.gov lists driver license and ID renewal, replacement and address updates, certain learner-to-provisional upgrades, personal vehicle registration renewal, and supported boat-registration or decal transactions. Additional participating agencies may appear in the dashboard. A listed service is not a promise that your individual record is eligible to finish online.",
          "TxT is most useful for an individual who manages more than one eligible state transaction and wants reminders. It does not replace every agency office or resolve all documentation issues. For a first driver license, title dispute, complex vehicle ownership change or other transaction missing from the menu, use the responsible agency's instructions."
        ],
        "table": {
          "caption": "TxT task routing — state service coverage verified on Texas.gov",
          "columns": [
            "Service",
            "Typical online path",
            "When to use a separate guide"
          ],
          "rows": [
            [
              "Renew eligible driver license or ID",
              "TxT / DPS",
              "First-time applicants and in-person document checks"
            ],
            [
              "Replace eligible DL/ID; update address",
              "TxT / DPS",
              "Track a card already mailed on the DPS status site"
            ],
            [
              "Renew personal vehicle registration",
              "TxT / TxDMV",
              "Title transfers and inspection-record problems"
            ],
            [
              "Boat renewal or replacement decals",
              "TxT supported boating services",
              "Nonstandard ownership or documentation issues"
            ]
          ]
        },
        "links": [
          {
            "label": "Texas.gov TxT service list",
            "href": "https://www.texas.gov/texas-by-texas/",
            "external": true
          },
          {
            "label": "Texas vehicle registration renewal",
            "href": "/texas-vehicle-registration-renewal",
            "external": false
          }
        ]
      },
      {
        "heading": "Set up an account without confusing TxT with a private service",
        "paragraphs": [
          "Use txt.texas.gov or the official Texas.gov link. Set up your individual account and notification preferences in the state system, not in a TexasDefined form. Keep each person’s account separate; sharing a household email or login does not establish eligibility for another person’s record.",
          "If identity verification fails, follow the account help in the official portal. TexasDefined does not create TxT accounts, handle state payments or collect your license number. Do not provide identity documents to a third-party guide, pop-up advertisement or unsolicited message."
        ],
        "links": [
          {
            "label": "Official TxT account portal",
            "href": "https://txt.texas.gov/",
            "external": true
          },
          {
            "label": "Texas.gov TxT help",
            "href": "https://www.texas.gov/texas-by-texas/",
            "external": true
          }
        ]
      },
      {
        "heading": "A practical example: license renewal and vehicle registration",
        "paragraphs": [
          "A driver whose current card is eligible for online renewal can check the license task in TxT and pay through the government service. If that driver also has an eligible personal vehicle registration, they can link that record separately. The card is issued by DPS; the registration is a TxDMV and county-office service even though both can appear on the dashboard.",
          "The deadlines are not interchangeable. A mailed driver license can take weeks to arrive; registration renewal has its own inspection and eligibility conditions. Keep each confirmation and follow the appropriate agency's tracking instructions."
        ],
        "links": [
          {
            "label": "Track a DPS driver license",
            "href": "/track-texas-drivers-license",
            "external": false
          },
          {
            "label": "Texas registration renewal rules",
            "href": "/texas-vehicle-registration-renewal",
            "external": false
          }
        ]
      },
      {
        heading: "Account creation and service eligibility are different",
        paragraphs: [
          "An account is not evidence that a license, vehicle or transaction is eligible. Someone moving to Texas who has no current Texas DL or ID should not try to renew vehicle registration in TxT; start with the agency's first-registration process. Other supported Texas Parks and Wildlife or Texas Department of Licensing and Regulation services may be available without linking a DL or ID.",
          "A vehicle renewal, card replacement and first-time title transfer require different records. TxT can also retrieve supported vehicle renewal receipts, track stickers and update eligible mailing addresses. If a service is absent or eligibility fails, log out and follow the issuing agency’s instructions rather than creating duplicate accounts."
        ],
        table: {
          caption: "TxT account routing",
          columns: ["Applicant", "Account route", "Service limits"],
          rows: [
            ["Current Texas DL/ID", "Personal email, mobile, SSN and audit number", "Link credential; each task must be eligible"],
            ["Adult without current Texas DL/ID", "Check Texas.gov's alternative account creation", "DPS and TxDMV unavailable without a current linked credential"],
            ["Missing audit number or failed identity verification", "Follow official TxT help or DPS service instructions", "Do not share identity information with a third party"]
          ]
        },
        links: [{ label: "Official TxT account FAQ", href: "https://www.texas.gov/help-support/frequently-asked-question/i-dont-have-texas-dl-or-id-can-i-still-create-txt-account", external: true }, { label: "Texas vehicle registration", href: "/texas-vehicle-registration" }]
      },
    ],
    related: [{ label: "Track a Texas driver license", href: "/track-texas-drivers-license" }, { label: "Texas driver license", href: "/texas-drivers-license" }, { label: "Texas vehicle registration", href: "/texas-vehicle-registration" }, { label: "Texas resources", href: "/texas-resources" }],
    faq: [
      { question: "Can I create a TxT account without a Texas driver license or ID?", answer: "Texas.gov allows eligible adults age 18 or older to create an account without a current Texas DL or ID, but DPS and TxDMV services require a current linked credential." },
      { question: "Is TxT an official Texas government service?", answer: "Yes. Texas by Texas (TxT) is provided through Texas.gov as the state's official digital government assistant and account system." },
      { question: "Can I renew my vehicle registration in TxT?", answer: "Texas.gov currently lists personal vehicle-registration renewal as a supported TxT service. Eligibility and available transactions should be confirmed in the official account." },
      { question: "Can I use TxT for a Texas driver license?", answer: "Texas.gov currently lists several eligible driver-license and ID transactions in TxT, including renewal, replacement and address changes. Not every transaction or applicant is necessarily eligible for online completion." },
    ],
  },

  "replace-texas-registration-receipt": {
    eyebrow: "Texas driving",
    title: "How to Replace a Lost Texas Vehicle Registration Receipt",
    intro: "Lost the receipt that proves your Texas vehicle registration? TxDMV provides a duplicate-receipt process using Form VTR-275, identification and the current duplicate-receipt fee.",
    updated: "December 17, 2026",
    quickAnswer: "TxDMV says a duplicate receipt for the current registration period can be requested with Form VTR-275, a copy of current government-issued photo identification and a $2 fee. Requests may be made through TxDMV or a county tax office using the methods the agency allows.",
    sections: [
      {
        heading: "What TxDMV requires for a duplicate receipt",
        paragraphs: ["TxDMV's current FAQ lists three core items: a completed Request for Texas Motor Vehicle Information (Form VTR-275), a copy of the applicant's current driver license or other government-issued photo identification, and the $2 duplicate-receipt fee."],
        links: [{ label: "TxDMV duplicate-registration FAQ", href: "https://www.txdmv.gov/faqs?field_faq_category_target_id=All&find=Registration+duplicate+", external: true }, { label: "Official Form VTR-275", href: "https://www.txdmv.gov/sites/default/files/form_files/VTR-275.pdf", external: true }],
      },
      {
        heading: "Where to submit the request",
        paragraphs: ["TxDMV says duplicate registration receipts may be requested in person or by mail. Its FAQ directs motorists to TxDMV regional service centers or local county tax offices and explains the payment method for mailed requests. County payment methods can differ."],
        links: [{ label: "TxDMV regional service centers", href: "https://www.txdmv.gov/regional-service-centers", external: true }, { label: "Find a Texas county tax office", href: "/find-my-dmv" }],
      },
      {
        heading: "Receipt versus registration sticker",
        paragraphs: ["A duplicate registration receipt is not the same transaction as replacing a lost registration sticker. TxDMV publishes a separate replacement-sticker process and fee, so use the form that matches what is actually missing."],
        links: [{ label: "TxDMV vehicle-registration information", href: "https://www.txdmv.gov/motorists/register-your-vehicle", external: true }, { label: "Texas vehicle-registration guide", href: "/texas-vehicle-registration" }],
      },
      {
        "heading": "The four-step duplicate-receipt checklist",
        "paragraphs": [
          "1. Confirm you need proof of the current registration period, not a replacement windshield sticker or an entirely new registration. 2. Download and complete TxDMV Form VTR-275, selecting the duplicate registration receipt request. 3. Sign it, attach a copy of current government-issued photo ID and include the $2 fee. 4. Submit the packet in person at a county tax office or TxDMV Regional Service Center, or mail it to the address specified on the official form.",
          "For a mailed request, follow the form's instructions for a check, money order or cashier's check payable to TxDMV; never mail cash. If submitting to a county office, contact the county for accepted payment methods. TxDMV notes that the mailing address printed on the form is valid even when it has no street name."
        ],
        "links": [
          {
            "label": "Official VTR-275 application",
            "href": "https://www.txdmv.gov/sites/default/files/form_files/VTR-275.pdf",
            "external": true
          },
          {
            "label": "TxDMV duplicate receipt FAQ",
            "href": "https://www.txdmv.gov/faqs?field_faq_category_target_id=All&find=Registration+duplicate+",
            "external": true
          }
        ]
      },
      {
        "heading": "What a duplicate receipt does not fix",
        "paragraphs": [
          "A duplicate receipt documents an existing current registration; it does not renew an expired registration, replace a windshield sticker or transfer ownership of the vehicle. The TxDMV registration manual limits duplicate receipts to currently registered vehicles.",
          "TxDMV says commercial vehicles must carry the receipt, while it recommends keeping the receipt in noncommercial vehicles as proof of registration. If you are missing both the registration proof and sticker, ask your county office which separate requests and fees apply before mailing the wrong form."
        ],
        "links": [
          {
            "label": "Official registration and renewal instructions",
            "href": "https://www.txdmv.gov/motorists/register-your-vehicle",
            "external": true
          },
          {
            "label": "Texas vehicle registration guide",
            "href": "/texas-vehicle-registration",
            "external": false
          }
        ]
      },
      {
        heading: "Do not pay for the wrong replacement",
        paragraphs: [
          "If you renewed online recently, check the TxDMV tracker or your TxT account for the renewal receipt before requesting a separate paid duplicate. A duplicate current-period receipt, a replacement sticker, and access to historical vehicle records are different requests. For records involving another owner, VTR-275 requires the applicable lawful purpose or authorization; do not request another person's record just because you have a plate number.",
          "Verify the submission address on the current form. TxDMV does not accept emailed VTR-275 requests. If your county offers its own submission route, confirm the office's instructions before sending a copy of identification. TexasDefined does not receive or process these documents."
        ],
        table: {
          caption: "Missing vehicle document decision guide",
          columns: ["What is missing?", "Correct route", "Cost or scope"],
          rows: [
            ["Recent online renewal receipt", "Check tracker or TxT", "Try retrieving existing proof first"],
            ["Current registration receipt", "VTR-275", "$2 duplicate receipt"],
            ["Registration sticker or plate", "VTR-60 replacement process", "$6.50 replacement fee; confirm eligibility"],
            ["Old registration records or another owner's information", "TxDMV motor vehicle records instructions", "Separate permitted-purpose and record request requirements"]
          ]
        },
        links: [{ label: "TxDMV online sticker and receipt tracking", href: "https://www.txdmv.gov/motorists/track", external: true }, { label: "Official VTR-60 replacement form", href: "https://www.txdmv.gov/sites/default/files/form_files/VTR-60.pdf", external: true }, { label: "TxDMV records request guidance", href: "https://www.txdmv.gov/open-records", external: true }]
      },
    ],
    related: [{ label: "Texas vehicle registration", href: "/texas-vehicle-registration" }, { label: "Texas DMV", href: "/texas-dmv" }, { label: "Find my DMV or county office", href: "/find-my-dmv" }, { label: "Texas by Texas (TxT)", href: "/texas-by-texas-txt" }],
    faq: [
      { question: "How much is a duplicate Texas registration receipt?", answer: "TxDMV currently lists a $2 fee for a duplicate registration receipt for the current registration period." },
      { question: "What form replaces a lost Texas registration receipt?", answer: "TxDMV currently directs applicants to Form VTR-275, Request for Texas Motor Vehicle Information." },
      { question: "Is a lost registration receipt the same as a lost sticker?", answer: "No. TxDMV treats a duplicate registration receipt and a replacement registration sticker as separate transactions with different requirements and fees." },
    ],
  },

  "texas-toll-tags": {
    eyebrow: "Texas driving",
    title: "EZ TAG vs. TxTag vs. TollTag: Which Texas Toll Tag Do You Need?",
    intro: "Texas has several toll-tag brands, but drivers do not generally need a separate tag for Houston, Austin and Dallas. The major Texas systems interoperate on Texas toll roads, while account features and local conveniences can differ by issuer.",
    updated: "September 1, 2026",
    quickAnswer: "You generally do not need three Texas toll tags. NTTA states that a TollTag works on other Texas toll roads, including lanes marked EZ TAG or TxTag, when the account is in good standing and the vehicle plate is correctly listed. Choose an issuer based on account terms and useful local features, not because the tag only works in one Texas region.",
    sections: [
      {
        heading: "The three names describe different issuers, not three isolated road networks",
        paragraphs: ["TollTag is issued by the North Texas Tollway Authority. EZ TAG is associated with the Harris County Toll Road Authority in the Houston area. TxTag is the statewide-branded toll account historically associated with Central Texas operations. For ordinary Texas toll-road travel, interoperability matters more than the logo on the windshield."],
        links: [{ label: "NTTA TollTag travel coverage", href: "https://www.ntta.org/plan-your-trip", external: true }, { label: "HCTRA EZ TAG", href: "https://www.hctra.org/", external: true }, { label: "TxTag", href: "https://www.txtag.org/", external: true }],
      },
      {
        heading: "Can TollTag, EZ TAG and TxTag be used outside their home region?",
        paragraphs: ["Yes, major Texas toll-tag systems are interoperable on Texas toll roads. NTTA explicitly says TollTag can be used on Texas toll roads from Austin to Houston and in lanes displaying EZ TAG or TxTag signs, subject to account and vehicle requirements. HCTRA likewise describes EZ TAG use across participating Texas electronic toll facilities."],
        links: [{ label: "NTTA: other Texas toll roads", href: "https://www.ntta.org/plan-your-trip", external: true }, { label: "HCTRA account information", href: "https://www.hctra.org/", external: true }],
      },
      {
        heading: "How to choose a Texas toll tag",
        paragraphs: ["Compare the issuer's current account requirements, payment settings, customer service, parking or airport features and any local benefits you actually use. For example, NTTA documents TollTag payment options at DFW Airport and Dallas Love Field. Features and terms can change, so verify them before opening an account."],
        links: [{ label: "NTTA TollTag details", href: "https://www.ntta.org/plan-your-trip", external: true }, { label: "Moving to Texas", href: "/moving-to-texas" }],
      },
      {
        heading: "Avoid duplicate-tag billing problems",
        paragraphs: ["If multiple active toll tags are mounted or associated with the same vehicle, verify each issuer's instructions before traveling. Keep the correct license plate and payment method on the account, and close or deactivate accounts you no longer intend to use according to the issuer's current process."],
      },
    ],
    related: [{ label: "Moving to Texas", href: "/moving-to-texas" }, { label: "Texas vehicle registration", href: "/texas-vehicle-registration" }, { label: "Texas DMV", href: "/texas-dmv" }, { label: "Texas resources", href: "/texas-resources" }],
    faq: [
      { question: "Do I need EZ TAG, TxTag and TollTag in Texas?", answer: "Generally, no. Major Texas toll-tag systems are interoperable on Texas toll roads. Choose one account that fits your needs and verify the issuer's current coverage and account terms." },
      { question: "Will a TollTag work in Houston and Austin?", answer: "NTTA says TollTag works on other Texas toll roads, including lanes that display EZ TAG or TxTag signs, when the account is in good standing and the vehicle plate is listed correctly." },
      { question: "Which Texas toll tag is best?", answer: "There is no universally best tag. Compare issuer account terms and extras you may use, such as local customer service or airport-parking features, because basic Texas toll-road interoperability overlaps." },
    ],
  },

  "start-a-business-in-texas": {
    eyebrow: "Texas business",
    title: "How to Start a Business in Texas",
    intro: "A practical map of the Texas business-startup process: choose a structure, register where required, obtain federal and state tax accounts, identify licenses and permits, and check local requirements before opening.",
    updated: "September 1, 2026",
    quickAnswer: "Texas does not require a general statewide business license, but that does not mean every business is license-free. The setup path can involve a Secretary of State or county filing, an IRS EIN, Texas Comptroller tax registration, activity-specific permits or professional licenses, and city or county requirements.",
    sections: [
      {
        heading: "Choose the business structure first",
        paragraphs: ["The filing path depends on whether the business operates as a sole proprietorship, partnership, corporation, LLC or another form. Texas.gov recommends choosing the structure before registration because liability, governance, taxes and filing obligations differ."],
        links: [{ label: "Governor's official Start a Business in Texas guide", href: "https://gov.texas.gov/business/page/start-a-business", external: true }],
      },
      {
        heading: "Register the business where the structure requires",
        paragraphs: ["Texas filing entities such as LLCs and corporations generally file formation documents with the Texas Secretary of State. Other names and structures can involve county-level assumed-name filings. Use the Secretary of State and local county clerk instructions for the structure you actually choose."],
        links: [{ label: "Texas Secretary of State business organizations", href: "https://www.sos.state.tx.us/corp/index.shtml", external: true }],
      },
      {
        heading: "Handle federal and Texas tax registration",
        paragraphs: ["An employer identification number is issued by the IRS, not the State of Texas. Texas tax responsibilities are administered by the Comptroller. Sales-tax permits, franchise-tax obligations and other accounts depend on the entity and business activity."],
        links: [{ label: "IRS employer identification numbers", href: "https://www.irs.gov/businesses/small-businesses-self-employed/employer-id-numbers", external: true }, { label: "Texas Comptroller business resources", href: "https://comptroller.texas.gov/taxes/permit/", external: true }],
      },
      {
        heading: "Texas has no general business license, but specific permits may apply",
        paragraphs: ["The Governor's Business Permit Office states that Texas does not require a general business license. Specific occupations and activities can still require state licenses, permits, certifications or registrations, and local governments may impose additional requirements."],
        links: [{ label: "Texas Business Permit Office", href: "https://gov.texas.gov/business/page/business-permits-office", external: true }],
      },
      {
        heading: "Check the local layer before opening",
        paragraphs: ["City and county rules can affect zoning, certificates of occupancy, food service, signage, health permits and other operating requirements. State formation does not substitute for local approval where a local rule applies."],
        links: [{ label: "Texas resources", href: "/texas-resources" }],
      },
      {
        heading: "If the business move includes employees or a new Texas site",
        paragraphs: ["A legal filing answers only one part of a company move. Site selection, labor-market depth, commute corridors, housing, schools, employee transition and household costs can determine whether a relocation works in practice. Use the corporate relocation workflow for the workforce side of the move, then verify registration, tax, permit and local operating requirements with the responsible agencies."],
        links: [{ label: "Corporate relocation to Texas", href: "/moving-to-texas?companyMove=employer#corporate-relocation" }, { label: "Texas industries", href: "/texas-industries" }],
      },
    ],
    related: [{ label: "Corporate relocation", href: "/moving-to-texas?companyMove=employer#corporate-relocation" }, { label: "Texas industries", href: "/texas-industries" }, { label: "Made in Texas", href: "/made-in-texas" }, { label: "Texas jobs & economy", href: "/article/texas-jobs-economy-industries" }, { label: "Texas resources", href: "/texas-resources" }, { label: "Texas sales tax explained", href: "/texas-sales-tax-explained" }, { label: "Moving to Texas", href: "/moving-to-texas" }, { label: "Texas guidebook", href: "/guides" }],
    faq: [
      { question: "Does Texas require a general business license?", answer: "No. The Governor's Business Permit Office says Texas does not require a general business license, although specific activities and professions can require licenses, permits or registrations." },
      { question: "Do I need an LLC to start a business in Texas?", answer: "No single entity type is required for every Texas business. The appropriate structure depends on ownership, liability, tax and governance considerations." },
      { question: "Where do Texas LLCs file?", answer: "Texas LLC formation documents are filed with the Texas Secretary of State. Separate federal, state-tax, licensing and local requirements may also apply." },
    ],
  },

  "everything-bigger-in-texas": {
    eyebrow: "Texas claims, checked",
    title: "Is Everything Really Bigger in Texas? Famous Texas Size Claims Fact-Checked",
    intro: "King Ranch, bat colonies, the Texas Capitol and the state's vast territory produce some genuine records. This fact-check separates measurable comparisons from claims that change depending on what is being counted.",
    updated: "November 13, 2026",
    quickAnswer: "Not everything is bigger in Texas. The Texas Capitol is 14.64 feet taller than the U.S. Capitol under the State Preservation Board's measuring method, and King Ranch covers more land than Rhode Island does. But Alaska has far more land than Texas, and a ranch is not the same thing as a state with coastal waters.",
    sections: [
      {
        heading: "Six Texas superlatives at a glance",
        paragraphs: [
          "Size claims become useful only after the comparison has a unit and a definition. The table pairs each familiar claim with its measurable version, a verdict and the main source. All acre-to-square-mile conversions use 640 acres per square mile; approximate figures remain approximate.",
          "A claim may be true under one definition and false under another. The important distinction for King Ranch is between Rhode Island's land area and Rhode Island's combined land-and-water area, not a semantic technicality."
        ],
        table: {
          caption: "Texas superlatives, definitions and sourced verdicts — reviewed November 13, 2026",
          columns: ["Claim", "Measured comparison", "Verdict / qualifier"],
          rows: [
            ["King Ranch is bigger than Rhode Island", "About 825,000 acres = 1,289 sq mi; Rhode Island land: 1,033.89 sq mi (2020 Census).", "True when comparing land areas; do not equate this with Rhode Island's total area including water."],
            ["Texas is the biggest U.S. state", "Texas land: 261,267.85 sq mi; Alaska land: 571,022.38 sq mi (2020 Census).", "False nationwide; Texas is the largest among the contiguous 48 states."],
            ["Texas Capitol is taller than the U.S. Capitol", "302.64 ft versus 288 ft, measured from specified ground-level points to the statues.", "True by 14.64 ft under the Texas State Preservation Board's definition."],
            ["Bracken Cave has the largest known bat colony", "Texas Parks and Wildlife describes more than 15 million Mexican free-tailed bats.", "Agency-supported, seasonal estimate; not a fixed census or an unrestricted public attraction."],
            ["Big Bend National Park is bigger than Rhode Island", "NPS: 801,163 acres = about 1,252 sq mi; Rhode Island land: 1,033.89 sq mi.", "Larger than Rhode Island's land area, smaller than the state's full land-and-water area."],
            ["Every Texas thing is the largest", "No common unit; broad slogan spans food, geography, history and marketing.", "Not a testable blanket fact. Check individual claims instead."]
          ]
        },
        links: [
          { label: "U.S. Census: Texas land area", href: "https://www.census.gov/quickfacts/fact/table/TX/LND110210", external: true },
          { label: "U.S. Census: Rhode Island land area", href: "https://www.census.gov/quickfacts/fact/table/RI/POP060210", external: true },
          { label: "Census state land-area comparison", href: "https://www2.census.gov/programs-surveys/sis/activities/math/mm-10_student.pdf", external: true }
        ]
      },
      {
        heading: "King Ranch: a striking comparison with a hidden definition",
        paragraphs: [
          "The Handbook of Texas puts King Ranch at approximately 825,000 acres on four separate South Texas divisions. Dividing by 640 gives roughly 1,289 square miles. The 2020 U.S. Census records Rhode Island at about 1,034 square miles of land; on that basis King Ranch's acreage exceeds Rhode Island's land area by approximately 255 square miles, or about 25%. The calculation compares the ranch's reported acreage to a government's measured land area, not two identical survey methods.",
          "The familiar claim is often shortened to 'bigger than the entire state of Rhode Island.' That can mislead: Rhode Island includes bays and other water area in total-area figures. The careful version is that King Ranch has greater reported acreage than Rhode Island's land area. The ranch's four divisions are not one unbroken giant square."
        ],
        links: [
          { label: "Handbook of Texas: King Ranch and its four divisions", href: "https://www.tshaonline.org/handbook/entries/king-ranch", external: true },
          { label: "U.S. Census: Rhode Island area", href: "https://www.census.gov/quickfacts/fact/table/RI/POP060210", external: true },
          { label: "King Ranch official maps", href: "https://king-ranch.com/about-us/maps/", external: true }
        ]
      },
      {
        heading: "Texas land versus Alaska: first among the lower 48 is not first nationally",
        paragraphs: [
          "Texas covers about 261,268 square miles of land, compared with Alaska's approximately 571,022 square miles in the 2020 Census geographical comparison. Alaska therefore has more than twice Texas's land area; California, at about 155,858 square miles, ranks below Texas. This is a land-area comparison, not an assertion about population, coastline or total land plus water.",
          "The difference between 'largest contiguous state' and 'largest state' is not pedantic. It is the whole answer to the familiar Texas question and demonstrates why geographic superlatives need an explicit category."
        ],
        links: [{ label: "Census Bureau: state land areas", href: "https://www2.census.gov/programs-surveys/sis/activities/math/mm-10_student.pdf", external: true }]
      },
      {
        heading: "The Texas Capitol really is taller — if you compare the published measuring points",
        paragraphs: [
          "The Texas State Preservation Board gives the state Capitol's height as 302.64 feet from the south-front ground level to the Goddess of Liberty star. It measures the U.S. Capitol at 288 feet from the east-front ground level to the top of the Statue of Freedom. That yields a 14.64-foot advantage for the Texas building.",
          "Buildings can be measured to roofs, domes, statues or other reference points. The comparison is true under the Board's published definition, and that definition belongs beside the number. Texas's Capitol is a historical work of architecture, not proof of any claim about the relative size of the two legislatures."
        ],
        links: [{ label: "Texas State Preservation Board: Capitol myths and measurements", href: "https://tspb.texas.gov/prop/tc/tc-history/myths-legends/index.html", external: true }]
      },
      {
        heading: "Bracken Cave: a real biological superlative, with seasonal uncertainty",
        paragraphs: [
          "Texas Parks and Wildlife describes the Bracken Cave Preserve near San Antonio as the world's largest known bat colony, home to more than 15 million Mexican free-tailed bats. This is a seasonal maternity colony whose numbers change during migration and breeding; the figure is not a permanent count of bats at the cave on any arbitrary day.",
          "There is also an access distinction. The cave and surrounding habitat are protected by Bat Conservation International. Calling it a world-scale natural wonder should not suggest a visitor can drive up for an unscheduled bat emergence or enter the cave. Use the current land manager's booking and conservation guidance rather than older generic sightseeing descriptions."
        ],
        links: [
          { label: "TPWD: Bracken Cave Preserve", href: "https://tpwd.texas.gov/huntwild/wild/species/bats/bat-watching-sites/bracken-cave-preserve.phtml", external: true },
          { label: "TPWD: Texas bat-watching sites", href: "https://tpwd.texas.gov/huntwild/wild/species/bats/bat-watching-sites/", external: true }
        ]
      },
      {
        heading: "Big Bend's footprint: another example where the measurement matters",
        paragraphs: [
          "The National Park Service records Big Bend National Park at 801,163 acres, about 1,252 square miles. That is larger than Rhode Island's land area and a little smaller than the reported acreage of King Ranch. But Big Bend is a federally protected national park and King Ranch is a privately held ranch complex: their size figures describe completely different institutions.",
          "The park stretches from Rio Grande canyons to Chisos Mountains habitats and is worth explaining through its geology and conservation role, not only its size. The 'everything bigger' slogan is most useful here as a doorway to the landscape's real natural history."
        ],
        links: [
          { label: "National Park Service: Big Bend statistics", href: "https://home.nps.gov/bibe/learn/management/statistics.htm", external: true },
          { label: "TexasDefined: Big Bend National Park", href: "/destination/big-bend-national-park" }
        ]
      },
      {
        heading: "How this fact-check was made",
        paragraphs: [
          "Figures above were taken from the Texas State Preservation Board, the U.S. Census Bureau, National Park Service, Texas Parks and Wildlife, and the Handbook of Texas. We convert acres to square miles by dividing by 640 and round figures only after conversion. Estimates are marked as such; historical source figures may change when their publishers revise data.",
          "Claims about 'largest' are interpreted narrowly: geography uses land area unless total area is expressly stated, biological claims repeat their agencies' 'largest known' qualification, and architectural comparisons specify the measurement endpoints. We have not personally surveyed the ranch, counted bats or measured buildings."
        ],
        links: [
          { label: "More source-backed Texas facts", href: "/texas-facts" },
          { label: "Official Texas symbols and designations", href: "/texas-symbols" }
        ]
      }
    ],
    related: [
      { label: "Texas facts", href: "/texas-facts" },
      { label: "Texas capitals and local designations", href: "/texas-capital-designations" },
      { label: "Things unique to Texas", href: "/things-unique-to-texas" },
      { label: "Texas history", href: "/texas-history" }
    ],
    faq: [
      { question: "Is King Ranch bigger than Rhode Island?", answer: "King Ranch's reported 825,000 acres (about 1,289 square miles) exceeds Rhode Island's 1,033.89 square miles of land. The frequently repeated wording does not distinguish that from Rhode Island's full area including water." },
      { question: "Is Texas the biggest state in the United States?", answer: "No. Alaska is much larger in land area. Texas ranks first among the contiguous 48 states." },
      { question: "Is the Texas Capitol taller than the U.S. Capitol?", answer: "Yes, by 14.64 feet using the measuring points published by the Texas State Preservation Board." },
      { question: "Can anyone visit Bracken Cave to see bats?", answer: "Do not assume walk-up access. It is a protected Bat Conservation International property; check current access rules and organized bat-watch opportunities before traveling." }
    ]
  },

  "what-does-chud-mean": {
    eyebrow: "Texas slang watch",
    title: "What Does 'Chud' Mean? Why Texans Were Searching the Slang Term in 2026",
    intro: "Chud is contemporary internet slang, not traditional Texas slang. The term drew unusual Texas search interest in 2026, so this guide separates the dictionary meaning, online political usage and Texas search-trend context.",
    updated: "September 1, 2026",
    quickAnswer: "Merriam-Webster defines 'chud' as a generalized insult similar to fool, jerk or troll and notes a more specific political use in which it can be a left-wing insult for someone viewed as far right. A 2026 Google Trends analysis reported by multiple outlets ranked 'chud' as Texas's most-searched slang term for the January 1–August 17 period. That does not make the word Texas slang.",
    sections: [
      {
        heading: "What chud means in current slang",
        paragraphs: ["Merriam-Webster's slang reference describes chud as a disparaging noun for someone viewed as foolish, rude, boorish, regressive or troll-like. The exact force depends on context, and it is normally insulting rather than neutral."],
        links: [{ label: "Merriam-Webster slang: chud", href: "https://www.merriam-webster.com/slang/chud", external: true }],
      },
      {
        heading: "The political meaning is narrower",
        paragraphs: ["Merriam-Webster also notes that in online political discourse the word is often used specifically as a left-wing insult for a far-right person. That political usage is one subset of the broader insult, not the only meaning of the word."],
        links: [{ label: "Merriam-Webster usage and origin", href: "https://www.merriam-webster.com/slang/chud", external: true }],
      },
      {
        heading: "Why the word showed up in Texas search data in 2026",
        paragraphs: ["A 2026 analysis attributed to Unscramblerer.com used Google Trends data from January 1 through August 17 and was reported by Texas-area media as placing 'chud' first among slang searches in Texas. Search-trend rankings are snapshots of a period and methodology; they do not establish regional origin or traditional usage."],
        links: [{ label: "2026 Texas search-trend report", href: "https://www.audacy.com/jackontheweb/latest/chud-larping-and-bird-were-the-most-searched-slang-words-in-texas-in-2026", external: true }],
      },
      {
        heading: "Is chud Texas slang?",
        paragraphs: ["No evidence supports treating chud as a traditional Texas regionalism. Its modern history is tied to internet culture, with Merriam-Webster discussing a possible connection to the 1984 science-fiction film C.H.U.D. Texas search interest in 2026 is a trend story, not an origin story."],
        links: [{ label: "Texas slang explained", href: "/texas-slang-explained" }, { label: "Texas slang and folklore", href: "/things-unique-to-texas/slang-folklore" }],
      },
    ],
    related: [{ label: "Texas slang explained", href: "/texas-slang-explained" }, { label: "Texas slang and folklore", href: "/things-unique-to-texas/slang-folklore" }, { label: "Things unique to Texas", href: "/things-unique-to-texas" }, { label: "Texas facts", href: "/texas-facts" }],
    faq: [
      { question: "What does chud mean?", answer: "In current slang, Merriam-Webster describes chud as a generalized insult similar to fool, jerk or troll. Context can make it more specifically political." },
      { question: "Is chud a political insult?", answer: "It can be. Merriam-Webster notes that in online political discourse it is often used as a left-wing insult for someone viewed as far right, while broader nonpolitical insulting uses also exist." },
      { question: "Is chud Texas slang?", answer: "No. A 2026 search-trend analysis reported high Texas interest in the term, but the word is contemporary internet slang rather than a traditional Texas regional expression." },
    ],
  },
};
