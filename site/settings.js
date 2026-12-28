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
  language: "en",                       // the language before anyone chooses, and always the one on the doctor's page
  languages: ["en", "es", "ar"],        // the choices on the first screen. Leave only ["en"] to switch the choice off
  direction: { en: "ltr", es: "ltr", ar: "rtl" },
  dates: { en: "en-US", es: "es-US", ar: "ar-u-nu-latn" },   // how dates look; Arabic keeps 1 2 3, like the cuff

  /* ---- 9. WORDING ----
     English, then Spanish, then Arabic. A wording change in one language
     must be made in the other two as well.                                   */
  text: { en: {
    langName: "English", chooseLanguage: "Choose your language", changeLanguage: "Language: English. Change",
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
  },

  /* ================= SPANISH =================
     DRAFT written by Claude. Needs a qualified medical translator before any patient uses it. */
  es: {
    langName: "Español", chooseLanguage: "Elija su idioma", changeLanguage: "Idioma: Español. Cambiar",
    demoLabel: "Demostración y traducción en borrador. No escriba información real de pacientes.",
    reset: "Reiniciar la demostración",
    resetDone: "La demostración volvió al primer toque.",
    storageOff: "Este teléfono no deja que la página guarde datos. Sus lecturas estarán aquí solo hasta que cierre esta página.",
    back: "Atrás", home: "Inicio",
    callClinic: "Llame a la clínica: {phone}",
    afterHours: "¿No contestan? Deje un mensaje con su nombre, número de teléfono y lectura, y pida que un médico le llame. Si se siente muy mal, llame al 911.",
    homeLabel: "{clinic}, ir al inicio",

    setupTitle: "¡Bienvenido! Active su tarjeta",
    setupBody: "Solo se hace una vez.",
    setupStaff: "Esta tarjeta es para pacientes. Personal de la clínica: por favor no se registre aquí.",
    nameLabel: "Su nombre", birthLabel: "Su fecha de nacimiento",
    setupDemo: "Esto es una demostración. Use un nombre y una fecha inventados.",
    birthHint: "MM/DD/AAAA",
    setupNeedName: "Escriba un nombre.", setupNeedBirth: "Escriba la fecha así, primero el mes: 01/31/1950.",
    setupAgree: "Acepto compartir mis lecturas con mi clínica.",
    setupNeedAgree: "Marque la casilla para continuar.",
    setupDone: "Terminar",
    setupReady: "Su tarjeta está lista.",

    howLink: "Cómo medir bien su presión arterial",
    howTitle: "Cómo medir bien su presión arterial",
    howGroups: [
      { title: "Antes de empezar", items: ["No fume, no tome café ni otra cafeína y no haga ejercicio durante los 30 minutos antes.", "Vaya al baño primero.", "Mídase a la misma hora todos los días."] },
      { title: "Siéntese bien", picture: "sit", items: ["La espalda apoyada en la silla.", "Los pies planos en el piso. No cruce las piernas.", "El brazo apoyado en una mesa, con el brazalete a la altura del corazón.", "El brazalete sobre la piel, en la parte de arriba del brazo, justo encima del codo. No sobre la ropa.", "Descanse 5 minutos."] },
      { title: "Mientras se mide", items: ["No se mueva. No hable ni use el teléfono.", "Mídase 2 veces, con 1 minuto entre una y otra. Anote las dos."] },
      { title: "Lea su aparato", picture: "cuff", items: ["El número de arriba es el más grande. Puede decir SYS.", "El número de abajo es el más pequeño. Puede decir DIA.", "Su aparato puede verse diferente."] }
    ],
    howSitAlt: "Una persona sentada a una mesa, con la espalda apoyada en la silla, los pies planos y el brazo sobre la mesa, con el brazalete en la parte de arriba del brazo.",
    howCuffAlt: "Pantalla del aparato con 128 junto a SYS, 78 junto a DIA y 72 junto a PULSE.",
    howDone: "Estoy listo",

    logTitle: "Anote su presión arterial",
    topLabel: "Número de arriba", topHint: "SYS en el aparato",
    bottomLabel: "Número de abajo", bottomHint: "DIA en el aparato",
    pulseLabel: "Pulso", pulseHint: "Opcional",
    typingHere: "Escribiendo aquí", keys: "Botones de números", erase: "Borrar", next: "Sigue", save: "Guardar",
    seeReadings: "Mis lecturas",
    lastReading: "La última: {bp}, {day}",
    noReadings: "Todavía no hay lecturas",
    needRefill: "Necesito más medicina",
    refillHint: "Abre un correo para que usted lo termine",

    errMissing: "Escriba este número.",
    errCheck: "Revise este número. No parece un número que mostraría un aparato para la casa.",
    errOrder: "El número de arriba debe ser más grande que el de abajo. Revise los dos números en su aparato.",
    rightTitle: "¿Está bien este número?",
    rightBody: "Este número no es común, así que queremos estar seguros.",
    rightYes: "Sí, guardar",
    rightNo: "No, quiero corregirlo",

    sendTitle: "Todavía no se envió",
    sendBody: "Toque el botón y luego toque Submit (Enviar) en la página siguiente.",
    send: "Enviar a mi clínica",
    sendCheck: "¿Tocó Submit (Enviar)? Si la página dijo que se envió, ya terminó. Si no, ábrala otra vez.",
    sendAgain: "Abrir la página otra vez",
    sentTitle: "¡Enviado!", sentBody: "Su clínica tiene esta lectura. Nadie la está mirando en este momento.",
    connectOn: "Este teléfono ya está conectado al formulario de prueba en {host}.", connectOff: "Este teléfono ya no está conectado a un formulario.",
    connectBad: "Ese enlace no funcionó. No se cambió nada.",
    savedTitle: "Guardado",
    normalRange: "Rango normal:", normalNumbers: "de {lowTop} a {normalTopMax} arriba, de {lowBottom} a {normalBottomMax} abajo",
    done: "Listo",
    deleteThis: "¿Lo escribió mal? Bórrelo",

    readingsTitle: "Mis lecturas",
    showDoctor: "Mostrar a mi médico",
    averageOf: "Promedio de {n} lecturas",
    averageOfOne: "Solo 1 lectura",
    aboveGoal: "{n} de {total} lecturas fueron de {goalTop} o más arriba, o de {goalBottom} o más abajo.",
    flagTitle: "Mire estas primero",
    flagHigh: "Muy alta", flagLow: "Baja", flagPulse: "Pulso {n}",
    flagMore: "Y {n} más, marcadas en la lista.",
    noFlags: "Aquí no hay lecturas muy altas ni muy bajas.",
    chartTitle: "Cada barra es una lectura",
    chartKeyTop: "Número de arriba", chartKeyBottom: "Número de abajo",
    chartGoal: "Líneas punteadas: {top} y {bottom}",
    chartAlt: "Gráfica de {n} lecturas. Los mismos números están en la lista de abajo.",
    chartHint: "Toque una barra para ver sus números.",
    listTitle: "Todas las lecturas, la más nueva primero",
    pulseIs: "Pulso {n}",
    del: "Borrar",
    delLabel: "Borrar la lectura {bp} de {day}",
    delTitle: "¿Borrar esta lectura?",
    delYes: "Sí, borrarla", delNo: "No, guardarla",
    deleted: "Lectura borrada.",
    emptyList: "Todavía no tiene lecturas. Anote la primera y aparecerá aquí.",
    doctorWho: "{name}, nacimiento {birth}",
    doctorTitle: "Presión arterial en casa",
    doctorNote: "Escrito por el paciente con un aparato para la casa.",
    doctorCard: "Tarjeta {code}.",
    colDate: "Fecha", colTime: "Hora", colBp: "Lectura", colPulse: "Pulso",

    refillTitle: "Su correo para pedir más medicina",
    refillWarn: "No es para emergencias. Si se siente muy mal, llame al 911.",
    refillSteps: ["Su aplicación de correo debe abrirse con un mensaje listo.", "Complete las partes entre (paréntesis).", "En la versión real, usted tocaría Enviar."],
    refillDemo: "Esto es una demostración. La dirección es inventada, así que no lo envíe.",
    refillAgain: "Abrir el correo otra vez",
    refillNoOpen: "¿No se abrió el correo?",
    refillNoOpenBody: "Copie el mensaje y péguelo en cualquier correo, o llame a la clínica.",
    refillCopy: "Copiar el mensaje",
    copied: "Copiado.", copyFailed: "No se pudo copiar. Mantenga presionado el mensaje para copiarlo.",
    refillOut: "Si ya no tiene medicina, llame a la clínica ahora. No espere un correo.",
    inboxTo: "Para", inboxSubject: "Asunto", inboxGoes: "En la versión real, esto llegaría a un correo compartido de la clínica, no a una sola persona.",
    refillEmail: {   // both languages, so the clinic can read it
      subject: "Refill request / Pedido de medicina",
      body: "Hello / Hola:\n\nMy name is / Me llamo: (escriba su nombre)\n\nI need a refill of / Necesito más de: (escriba su medicina)\n\nDays of medicine left / Días de medicina que me quedan: (escriba el número)\n\nThank you / Gracias\n\n[Demo only. Please do not send real patient information.]"
    },
    today: "Hoy", yesterday: "Ayer",

    messages: {
      normal:   { label: "En un rango saludable", body: "Muy bien por medirse. Siga anotando sus lecturas." },
      elevated: { label: "Un poco más de lo normal", body: "Está un poco por encima de lo normal. Siga anotando y muestre sus lecturas en su próxima cita." },
      above:    { label: "Un poco alta", body: "Una sola lectura no lo dice todo. Siga anotando y muestre sus lecturas en su próxima cita." },
      high:     { label: "Alta", call: true, note: "Si tiene dolor de pecho, dificultad para respirar, debilidad o dificultad para hablar, llame al 911 ahora.", body: "Siéntese y descanse, y mídase otra vez más tarde hoy. Si sus lecturas siguen así de altas, llame a la clínica." },
      wide:     { label: "Arriba está alta, abajo está baja", call: true, note: "Si se desmaya, o tiene dolor de pecho o dificultad para respirar, llame al 911 ahora.", body: "Descanse y mídase otra vez más tarde hoy. Si sus lecturas siguen así, o si se siente mareado, llame a la clínica." },
      lowBottom:{ label: "El número de abajo está un poco bajo", body: "Muchas personas se sienten bien con este número. Si se siente mareado o débil, siéntese y llame a la clínica. Siga anotando y muestre sus lecturas en su próxima cita." },
      pulse:    { label: "Revise su pulso", call: true,
                  emergencyTitle: "Llame al 911 si:", emergency: ["Se desmaya", "Tiene dolor de pecho", "Tiene dificultad para respirar"],
                  body: "Su pulso de {pulse} no es común. Siéntese y descanse unos minutos, y mídalo otra vez. Si sigue por debajo de {pulseMin} o por encima de {pulseMax}, llame a la clínica hoy. Nadie está mirando estas lecturas en este momento." },
      low:      { label: "Baja", call: true,
                  emergencyTitle: "Llame al 911 si:", emergency: ["Se desmaya", "Se siente confundido", "Tiene la piel fría y sudorosa", "Tiene dolor de pecho o dificultad para respirar"],
                  calmTitle: "Si se siente mareado o débil", calm: "Siéntese o acuéstese de inmediato. Luego llame a la clínica hoy.",
                  body: "Si se siente bien, esto puede ser normal para usted. Mídase otra vez más tarde y llame a la clínica si sigue baja. Nadie está mirando estas lecturas en este momento." },
      veryHigh: { label: "Muy alta", call: true,
                  emergencyTitle: "Llame al 911 ahora si tiene:", emergency: ["Dolor de pecho", "Dificultad para respirar", "Dolor de espalda", "Debilidad o adormecimiento", "Dificultad para ver", "Dificultad para hablar", "Confusión", "Un dolor de cabeza muy fuerte"],
                  emergencyNote: "No espere a medirse otra vez.",
                  calmTitle: "Si no tiene nada de esto", calm: "Siéntese tranquilo por lo menos 1 minuto. Luego mídase otra vez. Si sigue por encima de {maxTop} arriba o de {maxBottom} abajo, llame a la clínica de inmediato.",
                  body: "Nadie está mirando estas lecturas en este momento, así que por favor haga la llamada." }
    }
  },

  /* ================= ARABIC =================
     DRAFT written by Claude. Needs a qualified medical translator before any patient uses it. */
  ar: {
    langName: "العربية", chooseLanguage: "اختر لغتك", changeLanguage: "اللغة: العربية. تغيير",
    demoLabel: "نسخة تجريبية وترجمة أولية. لا تكتب معلومات مرضى حقيقية.",
    reset: "إعادة بدء التجربة",
    resetDone: "عادت التجربة إلى أول لمسة.",
    storageOff: "هذا الهاتف لا يسمح للصفحة بالحفظ. ستبقى قراءاتك هنا فقط حتى تغلق هذه الصفحة.",
    back: "رجوع", home: "الرئيسية",
    callClinic: "اتصل بالعيادة: {phone}",
    afterHours: "لا أحد يرد؟ اترك رسالة فيها اسمك ورقم هاتفك وقراءتك، واطلب أن يتصل بك طبيب. إذا شعرت بتعب شديد، اتصل بالرقم 911.",
    homeLabel: "{clinic}، إلى الصفحة الرئيسية",

    setupTitle: "أهلًا بك! فعّل بطاقتك",
    setupBody: "تفعل هذا مرة واحدة فقط.",
    setupStaff: "هذه البطاقة للمرضى. موظفو العيادة: يرجى عدم التسجيل هنا.",
    nameLabel: "اسمك", birthLabel: "تاريخ ميلادك",
    setupDemo: "هذه نسخة تجريبية. اكتب اسمًا وتاريخًا غير حقيقيين.",
    birthHint: "MM/DD/YYYY",
    setupNeedName: "اكتب اسمًا.", setupNeedBirth: "اكتب التاريخ هكذا، الشهر أولًا ثم اليوم: 01/31/1950.",
    setupAgree: "أوافق على مشاركة قراءاتي مع عيادتي.",
    setupNeedAgree: "ضع علامة في المربع للمتابعة.",
    setupDone: "إنهاء",
    setupReady: "بطاقتك جاهزة.",

    howLink: "كيف تقيس ضغط دمك بالطريقة الصحيحة",
    howTitle: "كيف تقيس ضغط دمك بالطريقة الصحيحة",
    howGroups: [
      { title: "قبل أن تبدأ", items: ["لا تدخن، ولا تشرب القهوة أو أي كافيين، ولا تمارس الرياضة خلال 30 دقيقة قبل القياس.", "اذهب إلى الحمام أولًا.", "قس في نفس الوقت كل يوم."] },
      { title: "اجلس بالطريقة الصحيحة", picture: "sit", items: ["أسند ظهرك إلى الكرسي.", "ضع قدميك على الأرض. لا تضع ساقًا فوق الأخرى.", "أرح ذراعك على طاولة، والسوار بمستوى قلبك.", "ضع السوار على الجلد في أعلى الذراع، فوق الكوع مباشرة، وليس فوق الملابس.", "استرح 5 دقائق."] },
      { title: "أثناء القياس", items: ["ابق ساكنًا. لا تتكلم ولا تستخدم هاتفك.", "قس مرتين، بينهما دقيقة واحدة. سجّل القراءتين."] },
      { title: "اقرأ جهازك", picture: "cuff", items: ["الرقم العلوي هو الأكبر. قد تجد بجانبه SYS.", "الرقم السفلي هو الأصغر. قد تجد بجانبه DIA.", "قد يبدو جهازك مختلفًا."] }
    ],
    howSitAlt: "شخص يجلس إلى طاولة، ظهره مسنود إلى الكرسي وقدماه على الأرض وذراعه على الطاولة، والسوار على أعلى الذراع.",
    howCuffAlt: "شاشة جهاز تعرض 128 بجانب SYS و78 بجانب DIA و72 بجانب PULSE.",
    howDone: "أنا جاهز",

    logTitle: "سجّل ضغط دمك",
    topLabel: "الرقم العلوي", topHint: "SYS على الجهاز",
    bottomLabel: "الرقم السفلي", bottomHint: "DIA على الجهاز",
    pulseLabel: "النبض", pulseHint: "اختياري",
    typingHere: "تكتب هنا الآن", keys: "أزرار الأرقام", erase: "مسح", next: "التالي", save: "حفظ",
    seeReadings: "قراءاتي",
    lastReading: "آخر قراءة: {bp}، {day}",
    noReadings: "لا توجد قراءات بعد",
    needRefill: "أحتاج إلى إعادة صرف دوائي",
    refillHint: "يفتح رسالة بريد لتكملها",

    errMissing: "اكتب هذا الرقم.",
    errCheck: "تحقق من هذا الرقم. لا يبدو رقمًا يظهر على جهاز منزلي.",
    errOrder: "يجب أن يكون الرقم العلوي أكبر من الرقم السفلي. تحقق من الرقمين على جهازك.",
    rightTitle: "هل هذا صحيح؟",
    rightBody: "هذا الرقم غير شائع، ونريد أن نتأكد.",
    rightYes: "نعم، احفظه",
    rightNo: "لا، أريد تصحيحه",

    sendTitle: "لم تُرسل بعد",
    sendBody: "اضغط الزر، ثم اضغط Submit (إرسال) في الصفحة التالية.",
    send: "أرسل إلى عيادتي",
    sendCheck: "هل ضغطت Submit (إرسال)؟ إذا ظهر أن القراءة أُرسلت، فقد انتهيت. إذا لم يظهر ذلك، افتح الصفحة مرة أخرى.",
    sendAgain: "افتح الصفحة مرة أخرى",
    sentTitle: "تم الإرسال!", sentBody: "وصلت هذه القراءة إلى عيادتك. لا أحد يراقبها الآن.",
    connectOn: "هذا الهاتف متصل الآن بالنموذج التجريبي على {host}.", connectOff: "لم يعد هذا الهاتف متصلًا بنموذج.",
    connectBad: "لم يعمل هذا الرابط. لم يتغير شيء.",
    savedTitle: "تم الحفظ",
    normalRange: "المعدل الطبيعي:", normalNumbers: "العلوي من {lowTop} إلى {normalTopMax}، والسفلي من {lowBottom} إلى {normalBottomMax}",
    done: "تم",
    deleteThis: "كتبته خطأ؟ احذفه",

    readingsTitle: "قراءاتي",
    showDoctor: "أرِ طبيبي",
    averageOf: "متوسط القراءات ({n})",
    averageOfOne: "قراءة واحدة فقط",
    aboveGoal: "{n} من {total} قراءة كان فيها الرقم العلوي {goalTop} أو أكثر، أو السفلي {goalBottom} أو أكثر.",
    flagTitle: "انظر إلى هذه أولًا",
    flagHigh: "مرتفع جدًا", flagLow: "منخفض", flagPulse: "النبض {n}",
    flagMore: "و{n} أخرى، عليها علامة في القائمة.",
    noFlags: "لا توجد هنا قراءات مرتفعة جدًا أو منخفضة جدًا.",
    chartTitle: "كل عمود هو قراءة واحدة",
    chartKeyTop: "الرقم العلوي", chartKeyBottom: "الرقم السفلي",
    chartGoal: "الخطوط المتقطعة: {top} و{bottom}",
    chartAlt: "رسم بياني للقراءات ({n}). نفس الأرقام موجودة في القائمة أدناه.",
    chartHint: "اضغط على عمود لترى أرقامه.",
    listTitle: "كل القراءات، الأحدث أولًا",
    pulseIs: "النبض {n}",
    del: "حذف",
    delLabel: "حذف القراءة {bp}، {day}",
    delTitle: "هل تريد حذف هذه القراءة؟",
    delYes: "نعم، احذفها", delNo: "لا، احتفظ بها",
    deleted: "تم حذف القراءة.",
    emptyList: "ليس لديك قراءات بعد. سجّل أول قراءة وستظهر هنا.",
    doctorWho: "{name}، تاريخ الميلاد {birth}",
    doctorTitle: "ضغط الدم في المنزل",
    doctorNote: "كتبها المريض من جهاز منزلي.",
    doctorCard: "البطاقة {code}.",
    colDate: "التاريخ", colTime: "الوقت", colBp: "القراءة", colPulse: "النبض",

    refillTitle: "رسالة طلب الدواء",
    refillWarn: "ليست للحالات الطارئة. إذا شعرت بتعب شديد، اتصل بالرقم 911.",
    refillSteps: ["يجب أن يفتح تطبيق البريد وفيه رسالة جاهزة.", "أكمل الأجزاء الموجودة بين (قوسين).", "في النسخة الحقيقية، تضغط بعدها على إرسال."],
    refillDemo: "هذه نسخة تجريبية. العنوان غير حقيقي، فلا ترسل الرسالة.",
    refillAgain: "افتح الرسالة مرة أخرى",
    refillNoOpen: "لم يفتح البريد؟",
    refillNoOpenBody: "انسخ الرسالة والصقها في أي بريد، أو اتصل بالعيادة.",
    refillCopy: "انسخ الرسالة",
    copied: "تم النسخ.", copyFailed: "لم ينجح النسخ. اضغط مطولًا على الرسالة لنسخها.",
    refillOut: "إذا انتهى دواؤك، اتصل بالعيادة الآن. لا تنتظر ردًا على البريد.",
    inboxTo: "إلى", inboxSubject: "الموضوع", inboxGoes: "في النسخة الحقيقية، تصل الرسالة إلى بريد مشترك في العيادة، وليس إلى شخص واحد.",
    refillEmail: {   // both languages, so the clinic can read it
      subject: "Refill request / طلب دواء",
      body: "Hello / مرحبًا\n\nMy name is / اسمي:\n(اكتب اسمك)\n\nI need a refill of / أحتاج إلى إعادة صرف:\n(اكتب اسم دوائك)\n\nDays of medicine left / عدد الأيام التي يكفيها دوائي:\n(اكتب الرقم)\n\nThank you / شكرًا\n\n[Demo only. Please do not send real patient information.]"
    },
    today: "اليوم", yesterday: "أمس",

    messages: {
      normal:   { label: "ضمن المعدل الصحي", body: "أحسنت بقياس ضغطك. استمر في تسجيل قراءاتك." },
      elevated: { label: "أعلى قليلًا من الطبيعي", body: "هذا أعلى قليلًا من الطبيعي. استمر في التسجيل، وأرِ قراءاتك لطبيبك في زيارتك القادمة." },
      above:    { label: "مرتفع قليلًا", body: "قراءة واحدة لا تكفي للحكم. استمر في التسجيل، وأرِ قراءاتك لطبيبك في زيارتك القادمة." },
      high:     { label: "مرتفع", call: true, note: "إذا كان لديك ألم في الصدر أو صعوبة في التنفس أو ضعف أو صعوبة في الكلام، اتصل بالرقم 911 الآن.", body: "اجلس واسترح، ثم قس مرة أخرى في وقت لاحق اليوم. إذا بقيت قراءاتك مرتفعة هكذا، اتصل بالعيادة." },
      wide:     { label: "العلوي مرتفع والسفلي منخفض", call: true, note: "إذا أغمي عليك، أو كان لديك ألم في الصدر أو صعوبة في التنفس، اتصل بالرقم 911 الآن.", body: "استرح، ثم قس مرة أخرى في وقت لاحق اليوم. إذا بقيت قراءاتك هكذا، أو شعرت بدوخة، اتصل بالعيادة." },
      lowBottom:{ label: "الرقم السفلي منخفض قليلًا", body: "كثير من الناس يشعرون أنهم بخير عند هذا الرقم. إذا شعرت بدوخة أو ضعف، اجلس واتصل بالعيادة. استمر في التسجيل، وأرِ قراءاتك لطبيبك في زيارتك القادمة." },
      pulse:    { label: "تحقق من نبضك", call: true,
                  emergencyTitle: "اتصل بالرقم 911 إذا:", emergency: ["أغمي عليك", "كان لديك ألم في الصدر", "كان لديك صعوبة في التنفس"],
                  body: "نبضك {pulse} غير شائع. اجلس واسترح بضع دقائق، ثم قسه مرة أخرى. إذا بقي أقل من {pulseMin} أو أعلى من {pulseMax}، اتصل بالعيادة اليوم. لا أحد يراقب هذه القراءات الآن." },
      low:      { label: "منخفض", call: true,
                  emergencyTitle: "اتصل بالرقم 911 إذا:", emergency: ["أغمي عليك", "شعرت بتشوش في التفكير", "كان جلدك باردًا ومتعرقًا", "كان لديك ألم في الصدر أو صعوبة في التنفس"],
                  calmTitle: "إذا شعرت بدوخة أو ضعف", calm: "اجلس أو استلقِ فورًا. ثم اتصل بالعيادة اليوم.",
                  body: "إذا كنت تشعر أنك بخير، فقد يكون هذا طبيعيًا لك. قس مرة أخرى لاحقًا، واتصل بالعيادة إذا بقي منخفضًا. لا أحد يراقب هذه القراءات الآن." },
      veryHigh: { label: "مرتفع جدًا", call: true,
                  emergencyTitle: "اتصل بالرقم 911 الآن إذا كان لديك:", emergency: ["ألم في الصدر", "صعوبة في التنفس", "ألم في الظهر", "ضعف أو خدر", "صعوبة في الرؤية", "صعوبة في الكلام", "تشوش في التفكير", "صداع شديد جدًا"],
                  emergencyNote: "لا تنتظر لتقيس مرة أخرى.",
                  calmTitle: "إذا لم يكن لديك أي من هذه", calm: "اجلس بهدوء لمدة دقيقة واحدة على الأقل. ثم قس مرة أخرى. إذا بقي الرقم العلوي أعلى من {maxTop} أو السفلي أعلى من {maxBottom}، اتصل بالعيادة فورًا.",
                  body: "لا أحد يراقب هذه القراءات الآن، لذا يرجى الاتصال." }
    }
  } }
};
