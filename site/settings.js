/* ============================================================
   SETTINGS: change colors, fonts, wording, ranges and the clinic
   name here. Nothing else needs to be edited for those changes.

   ALL HEALTH WORDING AND RANGES: DRAFT, needs clinician review.
   Sources are listed in docs/clinical-sources.md.
   ============================================================ */

/* ---- THE NUMBERS ----
   Change a limit here and the colors, the chart and the words all follow. */
const LIMITS = {
  veryHigh:  { top: 180, bottom: 120 },   // ABOVE either one: 911 box
  high:      { top: 140, bottom: 90 },    // at or above either one: red
  goal:      { top: 130, bottom: 80 },    // at or above either one: yellow. Dashed lines on the chart
  elevated:  { top: 120 },                // at or above: yellow
  low:       { top: 90, bottom: 60 },     // below either one is not normal
  veryLow:   { bottom: 50 }               // below this (or top below 90): low-reading advice and a flag
};

window.BP_SETTINGS = {
  limits: LIMITS,

  /* ---- 1. NAMES ---- */
  clinicName: "Your Clinic",
  clinicPhone: "(555) 555-0123",           // made up
  patientName: "Sample patient (not a real person)",

  /* ---- 2. COLORS (hex) ---- */
  colors: {
    ground: "#ffffff", onGround: "#32103f",      // page background and its text
    card: "#ffffff", ink: "#32103f",             // boxes and main text
    topBlock: "#ffc93c", bottomBlock: "#ffab91", pulseBlock: "#ead6f2",   // the three number blocks
    good: "#93dfa3", okay: "#ffd95e", bad: "#ff8078",   // result colors: green, yellow, red
    urgent: "#a3121b", alert: "#b3141d", lowTag: "#084f8a",               // 911 box, warnings, "Low" tag
    action: "#32103f", onAction: "#ffffff",      // main buttons
    box: "#ffffff", boxLine: "#32103f", line: "#d9c9de", mark: "#7a2f95", // number boxes, lines, chart
    focus: "#0050d8", demoBg: "#32103f", demoInk: "#ffffff"
  },

  /* ---- 3. FONTS (files live in /fonts) ---- */
  fonts: { body: "Lexend, system-ui, sans-serif", display: "Lexend, system-ui, sans-serif", digits: "Lexend, system-ui, sans-serif" },

  /* ---- 4. BLOOD PRESSURE RANGES ----
     Checked from top to bottom; the first one that fits is used.
     "tone" is the color behind the result: good, okay or bad.
     "flag" readings are always called out on the doctor view.      */
  ranges: [
    { id: "veryHigh",  tone: "bad",  flag: "high", when: r => r.top > LIMITS.veryHigh.top || r.bottom > LIMITS.veryHigh.bottom },
    { id: "low",       tone: "bad",  flag: "low",  when: r => r.top < LIMITS.low.top },
    { id: "wide",      tone: "bad",  flag: "low",  when: r => r.top >= LIMITS.goal.top && r.bottom < LIMITS.veryLow.bottom },
    { id: "wide",      tone: "bad",  when: r => r.top >= LIMITS.high.top && r.bottom < LIMITS.low.bottom },
    { id: "wide",      tone: "okay", when: r => r.top >= LIMITS.goal.top && r.bottom < LIMITS.low.bottom },
    { id: "low",       tone: "bad",  flag: "low",  when: r => r.bottom < LIMITS.veryLow.bottom },
    { id: "lowBottom", tone: "okay", when: r => r.bottom < LIMITS.low.bottom },
    { id: "high",      tone: "bad",  when: r => r.top >= LIMITS.high.top || r.bottom >= LIMITS.high.bottom },
    { id: "above",     tone: "okay", when: r => r.top >= LIMITS.goal.top || r.bottom >= LIMITS.goal.bottom },
    { id: "elevated",  tone: "okay", when: r => r.top >= LIMITS.elevated.top },
    { id: "normal",    tone: "good", when: r => true }
  ],

  /* ---- 5. TYPO CHECKS ----
     Outside "possible": a home cuff would not show this, so ask to retype.
     Outside "usual":    ask "Is this right?" and allow saving.
     A pulse outside "usual" also shows the pulse advice and is flagged.    */
  possible: { top: [40, 300], bottom: [20, 200], pulse: [20, 250] },
  usual:    { top: [80, 219], bottom: [45, 129], pulse: [40, 150] },

  /* ---- 6. REFILL EMAIL ----
     The refill button opens the patient's own email app with a draft.
     example.com is a reserved test address: mail to it reaches no one.
     The wording of the draft is in section 9 (refillEmail).           */
  refillAddress: "refills@example.com",

  /* ---- 7. SAMPLE READINGS ----
     [days ago, time, top, bottom, pulse]. Dates always count back from today. */
  sampleReadings: [
    [27, "08:05", 152, 92, 76], [26, "19:40", 148, 90, 74], [24, "08:15", 150, 88, 78],
    [23, "20:10", 146, 91, 72], [21, "07:55", 144, 86, 75], [20, "19:30", 149, 89, 80],
    [18, "08:20", 142, 87, 73], [17, "20:05", 139, 84, 71], [15, "08:00", 145, 88, 77],
    [13, "19:45", 184, 104, 88], [13, "19:52", 162, 94, 84], [12, "08:10", 147, 88, 76],
    [10, "08:25", 141, 85, 72], [9, "20:15", 138, 83, 70], [7, "07:50", 140, 86, 74],
    [6, "19:35", 136, 82, 71], [4, "08:05", 134, 83, 69], [3, "20:00", 137, 81, 72],
    [2, "08:15", 132, 79, 70], [1, "19:50", 135, 82, 71]
  ],

  /* ---- 8. TECHNICAL (leave alone) ---- */
  storageKey: "bp-tap-demo",
  howManyToShow: 20,
  language: "en",
  direction: { en: "ltr", es: "ltr", ar: "rtl" },

  /* ---- 9. WORDING ----
     To add Spanish or Arabic later, copy the whole "en" block to "es" or "ar",
     translate it, and change "language" above. Right-to-left is automatic.    */
  text: { en: {
    demoLabel: "Demo: sample data only. Do not enter real patient information.",
    reset: "Reset demo",
    resetDone: "The demo is back to the first tap.",
    storageOff: "This phone is not letting the page save. Your readings will stay only until you close this page.",
    back: "Back",
    home: "Home",
    callClinic: "Call the clinic: {phone}",
    afterHours: "No answer? Leave a message with your name, phone number and reading, and ask for a doctor to call you. If you feel very sick, call 911 instead.",   // DRAFT: confirm how often messages are checked
    homeLabel: "{clinic}, go to home",

    /* First tap: a test sign-up, kept on this phone only. DRAFT: the real consent wording needs privacy and QI/IRB review. */
    setupTitle: "Welcome! Set up your card",
    setupBody: "You only do this once.",
    setupStaff: "This card is for patients. Clinic staff: please do not sign up here.",
    nameLabel: "Your name", birthLabel: "Your date of birth",
    setupDemo: "This is a demo. Please use a made-up name and date.",
    birthHint: "MM/DD/YYYY",
    setupNeedName: "Please type a name.", setupNeedBirth: "Please type the date like this: 01/31/1950.",
    setupAgree: "I agree to share my readings with my clinic.",
    setupNeedAgree: "Please check the box to go on.",
    setupDone: "Finish setup",
    setupReady: "Your card is ready.",

    /* How to measure. Shown once after setup, then from the link under the number buttons.
       DRAFT: needs clinician review. Based on the AHA and CDC home blood pressure pages, see docs/clinical-sources.md. */
    howLink: "How to measure your blood pressure the right way",
    howTitle: "How to measure your blood pressure the right way",
    howGroups: [
      { title: "Before you start", items: ["Do not smoke, drink coffee or other caffeine, or exercise for 30 minutes before.", "Use the bathroom first.", "Check at the same time every day."] },
      { title: "Sit the right way", picture: "sit", items: ["Back against the chair.", "Feet flat on the floor. Do not cross your legs.", "Arm resting on a table, with the cuff as high as your heart.", "Cuff on your bare upper arm, just above the elbow. Not over clothes.", "Rest for 5 minutes."] },
      { title: "While you check", items: ["Stay still. Do not talk or use your phone.", "Check 2 times, 1 minute apart. Log both."] },
      { title: "Read your cuff", picture: "cuff", items: ["The top number is the bigger one. It may say SYS.", "The bottom number is the smaller one. It may say DIA.", "Your cuff may look different."] }
    ],
    howSitAlt: "A person sitting at a table, back against the chair, feet flat, arm resting on the table with the cuff on the upper arm.",
    howCuffAlt: "A cuff screen with 128 next to SYS, 78 next to DIA, and 72 next to PULSE.",
    howDone: "I am ready",

    logTitle: "Log your blood pressure",
    topLabel: "Top number", topHint: "SYS on cuff",
    bottomLabel: "Bottom number", bottomHint: "DIA on cuff",
    pulseLabel: "Pulse", pulseHint: "Optional",
    typingHere: "Typing here", keys: "Number buttons", erase: "Erase", next: "Next", save: "Save",
    seeReadings: "My readings",
    lastReading: "Last one: {bp}, {day}",
    noReadings: "No readings yet",
    needRefill: "I need a refill",
    refillHint: "Opens an email for you to finish",

    errMissing: "Please fill in this number.",
    errCheck: "Please check this number. It does not look like one a home cuff would show.",
    errOrder: "The top number should be bigger than the bottom number. Please check both numbers on your cuff.",
    rightTitle: "Is this right?",
    rightBody: "This number is not common, so we want to make sure.",
    rightYes: "Yes, save it",
    rightNo: "No, let me fix it",

    // only shown on a phone that was connected to a test form
    sendTitle: "Not sent yet",
    sendBody: "Tap the button, then tap Submit on the next page.",
    send: "Send to my clinic",
    sendCheck: "Did you tap Submit? If the form said it was submitted, you are done. If not, open it again.",
    sendAgain: "Open the form again",
    sentTitle: "Sent!", sentBody: "Your clinic has this reading. No one is watching it live.",   // shown only after the form sends the person back to #sent
    connectOn: "This phone is now connected to the test form at {host}.", connectOff: "This phone is no longer connected to a form.",
    connectBad: "That form link did not work. Nothing was changed.",
    savedTitle: "Saved",
    normalRange: "Normal range:", normalNumbers: "{lowTop} to {normalTopMax} on top, {lowBottom} to {normalBottomMax} on the bottom",
    done: "Done",
    deleteThis: "Typed it wrong? Delete it",

    readingsTitle: "My readings",
    showDoctor: "Show my doctor",
    averageOf: "Average of {n} readings",
    averageOfOne: "Only 1 reading",
    aboveGoal: "{n} of {total} readings were {goalTop} or more on top, or {goalBottom} or more on the bottom.",
    flagTitle: "Look at these first",
    flagHigh: "Very high", flagLow: "Low", flagPulse: "Pulse {n}",
    flagMore: "And {n} more, marked in the list.",
    noFlags: "No very high or very low readings here.",
    chartTitle: "Each bar is one reading",
    chartKeyTop: "Top number", chartKeyBottom: "Bottom number",
    chartGoal: "Dashed lines: {top} and {bottom}",
    chartAlt: "Chart of {n} readings. The same numbers are in the list below.",
    chartHint: "Tap a bar to see its numbers.",
    listTitle: "All readings, newest first",
    pulseIs: "Pulse {n}",
    del: "Delete",
    delLabel: "Delete reading {bp} from {day}",
    delTitle: "Delete this reading?",
    delYes: "Yes, delete it", delNo: "No, keep it",
    deleted: "Reading deleted.",
    emptyList: "You have no readings yet. Log your first one and it will show here.",
    doctorWho: "{name}, born {birth}",
    doctorTitle: "Home blood pressure",
    doctorNote: "Typed in by the patient from a home cuff.",
    doctorCard: "Card {code}.",
    colDate: "Date", colTime: "Time", colBp: "Reading", colPulse: "Pulse",

    refillTitle: "Your refill email",
    refillWarn: "Not for emergencies. If you feel very sick, call 911.",
    refillSteps: ["Your email app should open with a message ready.", "Fill in the parts in (parentheses).", "In the real version, you would then press Send."],
    refillDemo: "This is a demo. The address is made up, so please do not send it.",
    refillAgain: "Open the email again",
    refillNoOpen: "Email did not open?",
    refillNoOpenBody: "Copy the message and paste it into any email, or call the clinic.",
    refillCopy: "Copy the message",
    copied: "Copied.", copyFailed: "Copying did not work. Press and hold the message to copy it.",
    refillOut: "If you are out of medicine now, call the clinic. Do not wait for an email.",
    inboxTo: "To", inboxSubject: "Subject", inboxGoes: "In the real version, this would go to one shared clinic inbox, not one person.",
    refillEmail: {
      subject: "Refill request",
      body: "Hello,\n\nMy name is (insert your name).\n\nI need a refill of (insert your medicine).\n\nI have (insert number) days of medicine left.\n\nThank you.\n\n[Demo only. Please do not send real patient information.]"
    },
    today: "Today", yesterday: "Yesterday",

    /* Messages after saving. DRAFT: needs clinician review. */
    messages: {
      normal:   { label: "In a healthy range", body: "Nice work checking. Keep logging your readings." },
      elevated: { label: "Just above normal", body: "This is a little above normal. Keep logging, and show your readings at your next visit." },
      above:    { label: "A little high", body: "One reading does not tell the whole story. Keep logging, and show your readings at your next visit." },
      high:     { label: "High", call: true, note: "If you have chest pain, trouble breathing, weakness or trouble speaking, call 911 now.", body: "Sit and rest, and check again later today. If your readings stay this high, call the clinic." },
      wide:     { label: "Top is high, bottom is low", call: true, note: "If you faint, or have chest pain or trouble breathing, call 911 now.", body: "Rest, and check again later today. If your readings stay like this, or you feel dizzy, call the clinic." },
      lowBottom:{ label: "Bottom number is a little low", body: "Many people feel fine at this level. If you feel dizzy or weak, sit down and call the clinic. Keep logging, and show your readings at your next visit." },
      pulse:    { label: "Check your pulse", call: true,
                  emergencyTitle: "Call 911 if you:", emergency: ["Faint or pass out", "Have chest pain", "Have trouble breathing"],
                  body: "Your pulse of {pulse} is not common. Sit and rest for a few minutes, then check it again. If it stays below {pulseMin} or above {pulseMax}, call the clinic today. No one is watching these readings live." },
      low:      { label: "Low", call: true,
                  emergencyTitle: "Call 911 if you:", emergency: ["Faint or pass out", "Feel confused", "Have cold, sweaty skin", "Have chest pain or trouble breathing"],
                  calmTitle: "If you feel dizzy or weak", calm: "Sit or lie down right away. Then call the clinic today.",
                  body: "If you feel fine, this may be normal for you. Check again later, and call the clinic if it stays low. No one is watching these readings live." },
      veryHigh: { label: "Very high", call: true,
                  emergencyTitle: "Call 911 now if you have:", emergency: ["Chest pain", "Trouble breathing", "Back pain", "Weakness or numbness", "Trouble seeing", "Trouble speaking", "Confusion", "A very bad headache"],
                  emergencyNote: "Do not wait to check again.",
                  calmTitle: "If you have none of these", calm: "Sit quietly for at least 1 minute. Then check again. If it is still above {maxTop} on top or {maxBottom} on the bottom, call the clinic right away.",
                  body: "No one is watching these readings live, so please make the call." }
    }
  } }
};
