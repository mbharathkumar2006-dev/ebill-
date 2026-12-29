(() => {
  "use strict";

  const isLocalhost = ["localhost", "127.0.0.1"].includes(window.location.hostname);
  const configuredApiBase = typeof window.EBILL_API_BASE === "string"
    ? window.EBILL_API_BASE.trim().replace(/\/$/, "")
    : "";
  const API_BASE = configuredApiBase
    || (isLocalhost && window.location.port !== "8080" ? "http://127.0.0.1:5000" : "");
  const translations = {
    en: {
      workspace: "WORKSPACE", account: "ACCOUNT", demoPortal: "Demo portal", sampleData: "Sample data only",
      noAccount: "No account linked", signInToLoad: "Sign in to load account details", connectedAccount: "Connected account",
      tagline: "Smart Electricity Billing & Management",
      search: "Search bills, payments...", domesticConsumer: "Domestic consumer", commercialConsumer: "Commercial consumer", footerText: "eBill customer portal · Demonstration interface",
      overview: "Overview", electricityAccount: "My Electricity Account", generateBill: "Generate Bill", makePayment: "Make Payment",
      notificationsLabel: "Notifications",
      consumptionDetails: "Consumption Details", paymentHistory: "Payment History", billHistory: "Bill History",
      supportTicket: "Support Ticket", reportIssue: "Report an Issue", profile: "Profile", settings: "System Settings",
      welcome: "Welcome Back", overviewSubtitle: "Overview of your electricity account.", today: "Today", yesterday: "Yesterday",
      thisWeek: "This Week", thisMonth: "This Month", lastMonth: "Last Month", thisYear: "This Year", allTime: "All Time",
      payNow: "Make Payment", viewCurrentBill: "View Current Bill", billSummary: "Electricity Bill Summary",
      pendingPayments: "Pending Payments", consumptionSummary: "Consumption Summary", accountInformation: "Account Information",
      currentBillAmount: "Current Bill Amount", unitsConsumed: "Units Consumed", lastBillAmount: "Last Bill Amount",
      outstandingAmount: "Outstanding Amount", pendingBills: "Pending Bills", dueDate: "Due Date",
      currentMonthUnits: "Current Month Units", previousMonthUnits: "Previous Month Units", averageConsumption: "Average Consumption",
      accountStatus: "Account Status", meterNumber: "Meter Number", connectionType: "Connection Type",
      active: "Active", domestic: "Domestic", commercial: "Commercial", cancelled: "Cancelled",
      demoQrGraphic: "Demo graphic only · Not a scannable payment code",
      performance: "PERFORMANCE", electricityConsumption: "Electricity Consumption Overview",
      consumptionSubtitle: "Your monthly and daily energy use at a glance.", year: "Year", month: "Month", week: "Week",
      monthlyConsumption: "Monthly consumption", dailyConsumption: "Daily consumption", currentPeriod: "Current period", previousMonth: "Previous month",
      kwh: "Units consumed in kWh", bills: "Electricity Bills", payments: "Payments", allStatuses: "All statuses",
      billNumber: "Bill Number", billingPeriod: "Billing Period", billAmount: "Bill Amount", paymentStatus: "Payment Status",
      action: "Action", viewBill: "View Bill", transactionId: "Transaction ID", paymentDate: "Payment Date",
      paymentMethod: "Payment Method", amount: "Amount", noBills: "No bills match your search.", noPayments: "No payment records to display.",
      accountTitle: "Electricity Account", accountSubtitle: "Account and meter details for your connected service.",
      accountDetails: "Account details", consumerName: "Consumer Name", accountId: "BESCOM Account ID", sampleNotice: "Sample BESCOM-style data for demonstration only. This portal is not connected to the real BESCOM system.",
      readingTitle: "Submit Meter Reading", currentReading: "Current meter reading", submitReading: "Submit Reading", readingHelp: "The reading must be equal to or higher than the previous reading.",
      unitsToAdd: "Units consumed (1–1,000)", unitsRangeHelp: "Enter a whole number from 1 to 1,000. The current meter reading will be calculated from the previous reading.",
      meterReading: "Meter reading",
      readingSaved: "Meter reading saved successfully.", readingNotConfirmed: "The backend did not confirm that this reading was saved. Please try again.", signInBeforeReading: "Sign in before submitting a meter reading.", generateNow: "Generate Bill", billTitle: "Current Electricity Bill", billSubtitle: "Review your latest electricity invoice.",
      invoice: "Electricity Bill", invoiceNumber: "Invoice Number", billPeriod: "Billing period", billDate: "Bill date",
      consumerInformation: "Consumer information", meterReadings: "Meter readings", previousReading: "Previous reading",
      currentReadingLabel: "Current reading", units: "Units consumed", chargeBreakdown: "Charge breakdown", energyCharges: "Energy charges",
      fixedCharges: "Fixed charges", additionalCharges: "Additional charges", taxes: "Taxes", previousDues: "Previous dues",
      totalPayable: "Total payable amount", printDownload: "Print / Download PDF", noCurrentBill: "No current bill is available.",
      noCurrentBillHelp: "Submit a meter reading from your Electricity Account, then generate a bill.",
      consumptionTitle: "Consumption Details", consumptionPageSubtitle: "Track your electricity usage over time.",
      paymentTitle: "Demo Payment Simulation", paymentSubtitle: "Test a payment flow without transferring real money.",
      outstanding: "Total outstanding amount", selectBill: "Select bill", chooseBill: "Choose an unpaid bill",
      demoQrLabel: "Demo payment QR", demoOnly: "Demo only · Not a real payment",
      sandboxNotice: "Demo Payment Simulation · No real money is transferred",
      upiQrTitle: "Demo payment QR",
      upiManualNotice: "This QR is for the demo flow only. It does not open a UPI payment or transfer money.",
      upiQrCreated: "Demo payment QR is ready.",
      verifyPayment: "Payment processing", paymentPending: "Your demo payment is being processed.",
      paymentReceipt: "Payment receipt", paymentReference: "Payment reference",
      amountPaid: "Amount", demoTransactionId: "Demo transaction ID",
      createQr: "Scan & Pay", createQrHelp: "Open the demo QR, then press “I've Scanned & Paid” to begin the 30-second simulation.",
      scannedPaid: "I've Scanned & Paid", secondsRemaining: "seconds remaining",
      downloadInvoice: "Download Invoice", invoiceDownloadStarted: "Invoice download started. Check your browser downloads.",
      paymentAlreadyProcessing: "This bill's demo payment is already processing.",
      payByUpi: "UPI payment options", upiNote: "No UPI PIN or card details are requested or stored.",
      paymentInstructions: "Payment instructions", instructionOne: "Choose the bill to use for this demo.", instructionTwo: "Press Scan & Pay to display its demo QR.", instructionThree: "Press “I've Scanned & Paid” to start the 30-second simulation.",
      confirmDemo: "Demo Payment Simulation", confirmHelp: "No real UPI transaction or money transfer is made.",
      demoPaymentCreated: "Demo QR created. No money will be transferred.",
      paymentSuccess: "Demo payment completed. No real money was transferred.", demoPaymentSuccess: "Demo payment completed.",
      paymentProcessing: "Processing",
      paymentFailed: "Demonstration payment failed.", paymentCancelled: "Demonstration payment cancelled.",
      payStatus: "Status", transactionComplete: "Transaction ID", noUnpaidBill: "There are no unpaid bills to pay.",
      historyTitle: "Payment History", historySubtitle: "A record of your completed and attempted payments.",
      billHistoryTitle: "Bill History", billHistorySubtitle: "All electricity bills associated with your account.",
      supportTitle: "Support Tickets", supportSubtitle: "Create and track a request for customer support.",
      createTicket: "Create a support ticket", subject: "Subject", category: "Category", description: "Description",
      selectCategory: "Select a category", billingHelp: "Billing query", meterIssue: "Meter issue", paymentIssue: "Payment issue",
      connectionIssue: "Connection issue", other: "Other", sendTicket: "Submit Ticket", myTickets: "Your tickets",
      reportTitle: "Report an Issue", reportSubtitle: "Tell us about an issue with your demo account or portal.",
      reportSent: "Your report has been saved in this browser.", issueType: "Issue type", issueDescription: "Describe the issue",
      submitReport: "Submit Report", profileTitle: "Profile", profileSubtitle: "Your customer profile information.",
      personalDetails: "Personal details", fullName: "Full name", email: "Email address", mobile: "Mobile number",
      saveProfile: "Save profile", profileSaved: "Profile saved in this browser.", signIn: "Sign in",
      signOut: "Sign out", settingsTitle: "System Settings", settingsSubtitle: "Preferences for this portal on this device.",
      language: "Interface language", notificationsSetting: "Notifications", notificationsHelp: "Show account and billing reminders.",
      saveSettings: "Save settings", settingsSaved: "Settings saved.", searchPlaceholder: "Search bills and payments",
      off: "Off", profileLocalOnly: "Profile edits are saved in this browser only.",
      all: "All", paid: "Paid", unpaid: "Unpaid", pending: "Pending", processing: "Processing", failed: "Failed", success: "Success",
      overdue: "Overdue", view: "View", open: "Open", closed: "Closed", todayShort: "Today",
      signInTitle: "Connect your account", signInDescription: "Sign in to load your own bills from the eBill API.",
      authHeadline: "Your electricity account, clearly managed.",
      authBody: "Sign in to view your account, bills, consumption, and payment history.",
      authFormTitle: "Welcome to eBill",
      authRegisterTitle: "Create your eBill account",
      authFormSubtitle: "Sign in to access your electricity account.",
      registerSubtitle: "Create an account to manage your electricity service.",
      otpLoginSubtitle: "Enter your email and we will send a one-time sign-in code.",
      authOtpTitle: "Verify your email",
      authOtpSubtitle: "Enter the 6-digit code sent to",
      otp: "One-time code",
      otpPlaceholder: "Enter 6-digit code",
      usePassword: "Use Password",
      useOtp: "Use OTP",
      sendCode: "Send OTP",
      resendCode: "Resend code",
      changeEmail: "Change email",
      verifyCreate: "Verify & Create Account",
      verifySignIn: "Verify & Sign In",
      otpExpiry: "Your code expires in 10 minutes.",
      registrationCodeSent: "Verification code sent. Your account will be created after verification.",
      loginCodeSent: "If the account exists, a sign-in code has been sent.",
      codeResent: "A new verification code has been sent.",
      authFooter: "Secure sign-in · Your password is protected",
      authDemoNote: "This is a demonstration portal. Sign in to load your account details.",
      authBrandKicker: "eBill · ELECTRICITY BILLING PORTAL",
      authBenefitBills: "View Electricity Bills",
      authBenefitUsage: "Track Electricity Consumption",
      authBenefitPayments: "Make Online Payments",
      authBenefitHistory: "Check Payment History",
      register: "Create Account", login: "Sign In", password: "Password", confirmPassword: "Confirm Password", accountIdField: "Account ID",
      mobileField: "Mobile Number", optional: "Optional", signedIn: "Signed in successfully.", registered: "Account registered. You can now sign in.",
      generatedIdsNotice: "Optional · Leave blank to generate an account ID automatically.",
      rememberMe: "Remember Me", forgotPassword: "Forgot Password?", showPassword: "Show", hidePassword: "Hide",
      passwordMismatch: "Passwords do not match.",
      privacyPolicy: "Privacy Policy", termsConditions: "Terms and Conditions", contactSupport: "Contact Support", helpCentre: "Help Centre",
      forgotPasswordInfo: "Password recovery is not available in this demonstration. Contact your portal administrator for help.",
      privacyInfo: "This demonstration portal uses sample billing data. Do not enter real payment details or sensitive account credentials.",
      termsInfo: "This portal is for demonstration only. Sample bills and simulated payments are not real utility services or transactions.",
      supportInfo: "Support contact details have not been configured for this demonstration portal.",
      helpInfo: "Create an account with your name and email, then sign in to explore sample bills, account details, and payment history.",
      apiUnavailable: "Could not connect to the API. Account details are left empty.", signedOut: "Signed out.",
      notificationTitle: "Account reminders", notificationBody: "This portal is showing sample reminders. Sign in to view your account information.",
      dueSoon: "Your current bill is due soon.", needLogin: "Sign in to sync this action with your account. This screen is still in demonstration mode.",
      noData: "No data available.", save: "Save", cancel: "Cancel", close: "Close", remove: "Remove",
      madeFor: "Smart Electricity Billing & Management"
    },
    kn: {
      workspace: "ಕಾರ್ಯಸ್ಥಳ", account: "ಖಾತೆ", demoPortal: "ಡೆಮೋ ಪೋರ್ಟಲ್", sampleData: "ಮಾದರಿ ಡೇಟಾ ಮಾತ್ರ",
      noAccount: "ಯಾವುದೇ ಖಾತೆ ಸಂಪರ್ಕಗೊಂಡಿಲ್ಲ", signInToLoad: "ಖಾತೆ ವಿವರಗಳಿಗಾಗಿ ಸೈನ್ ಇನ್ ಮಾಡಿ", connectedAccount: "ಸಂಪರ್ಕಿತ ಖಾತೆ",
      tagline: "ಸ್ಮಾರ್ಟ್ ವಿದ್ಯುತ್ ಬಿಲ್ಲಿಂಗ್ ಮತ್ತು ನಿರ್ವಹಣೆ",
      search: "ಬಿಲ್‌ಗಳು, ಪಾವತಿಗಳನ್ನು ಹುಡುಕಿ...", domesticConsumer: "ಗೃಹ ಬಳಕೆದಾರ", commercialConsumer: "ವಾಣಿಜ್ಯ ಬಳಕೆದಾರ", footerText: "eBill ಗ್ರಾಹಕ ಪೋರ್ಟಲ್ · ಪ್ರಾತ್ಯಕ್ಷಿಕೆ",
      overview: "ಅವಲೋಕನ", electricityAccount: "ನನ್ನ ವಿದ್ಯುತ್ ಖಾತೆ", generateBill: "ಬಿಲ್ ರಚಿಸಿ", makePayment: "ಪಾವತಿ ಮಾಡಿ",
      notificationsLabel: "ಅಧಿಸೂಚನೆಗಳು",
      consumptionDetails: "ಬಳಕೆ ವಿವರಗಳು", paymentHistory: "ಪಾವತಿ ಇತಿಹಾಸ", billHistory: "ಬಿಲ್ ಇತಿಹಾಸ",
      supportTicket: "ಬೆಂಬಲ ಟಿಕೆಟ್", reportIssue: "ಸಮಸ್ಯೆ ವರದಿ", profile: "ಪ್ರೊಫೈಲ್", settings: "ಸಿಸ್ಟಮ್ ಸೆಟ್ಟಿಂಗ್‌ಗಳು",
      welcome: "ಮರಳಿ ಸ್ವಾಗತ", overviewSubtitle: "ನಿಮ್ಮ ವಿದ್ಯುತ್ ಖಾತೆಯ ಅವಲೋಕನ.", today: "ಇಂದು", yesterday: "ನಿನ್ನೆ",
      thisWeek: "ಈ ವಾರ", thisMonth: "ಈ ತಿಂಗಳು", lastMonth: "ಕಳೆದ ತಿಂಗಳು", thisYear: "ಈ ವರ್ಷ", allTime: "ಎಲ್ಲಾ ಅವಧಿ",
      payNow: "ಪಾವತಿ ಮಾಡಿ", viewCurrentBill: "ಪ್ರಸ್ತುತ ಬಿಲ್ ನೋಡಿ", billSummary: "ವಿದ್ಯುತ್ ಬಿಲ್ ಸಾರಾಂಶ",
      pendingPayments: "ಬಾಕಿ ಪಾವತಿಗಳು", consumptionSummary: "ಬಳಕೆ ಸಾರಾಂಶ", accountInformation: "ಖಾತೆ ಮಾಹಿತಿ",
      currentBillAmount: "ಪ್ರಸ್ತುತ ಬಿಲ್ ಮೊತ್ತ", unitsConsumed: "ಬಳಸಿದ ಯೂನಿಟ್‌ಗಳು", lastBillAmount: "ಹಿಂದಿನ ಬಿಲ್ ಮೊತ್ತ",
      outstandingAmount: "ಪಾವತಿಸಬೇಕಾದ ಮೊತ್ತ", pendingBills: "ಬಾಕಿ ಬಿಲ್‌ಗಳು", dueDate: "ಪಾವತಿ ಕೊನೆಯ ದಿನ",
      currentMonthUnits: "ಈ ತಿಂಗಳ ಯೂನಿಟ್‌ಗಳು", previousMonthUnits: "ಹಿಂದಿನ ತಿಂಗಳ ಯೂನಿಟ್‌ಗಳು", averageConsumption: "ಸರಾಸರಿ ಬಳಕೆ",
      accountStatus: "ಖಾತೆ ಸ್ಥಿತಿ", meterNumber: "ಮೀಟರ್ ಸಂಖ್ಯೆ", connectionType: "ಸಂಪರ್ಕದ ಪ್ರಕಾರ",
      active: "ಸಕ್ರಿಯ", domestic: "ಗೃಹ ಬಳಕೆ", commercial: "ವಾಣಿಜ್ಯ", cancelled: "ರದ್ದಾಗಿದೆ",
      demoQrGraphic: "ಡೆಮೋ ಚಿತ್ರ ಮಾತ್ರ · ಸ್ಕ್ಯಾನ್ ಮಾಡಬಹುದಾದ ಪಾವತಿ ಕೋಡ್ ಅಲ್ಲ",
      performance: "ಬಳಕೆ", electricityConsumption: "ವಿದ್ಯುತ್ ಬಳಕೆ ಅವಲೋಕನ",
      consumptionSubtitle: "ನಿಮ್ಮ ಮಾಸಿಕ ಮತ್ತು ದೈನಂದಿನ ವಿದ್ಯುತ್ ಬಳಕೆಯ ವಿವರ.", year: "ವರ್ಷ", month: "ತಿಂಗಳು", week: "ವಾರ",
      monthlyConsumption: "ಮಾಸಿಕ ಬಳಕೆ", dailyConsumption: "ದೈನಂದಿನ ಬಳಕೆ", currentPeriod: "ಪ್ರಸ್ತುತ ಅವಧಿ", previousMonth: "ಹಿಂದಿನ ತಿಂಗಳು",
      kwh: "ಬಳಸಿದ ಯೂನಿಟ್‌ಗಳು (kWh)", bills: "ವಿದ್ಯುತ್ ಬಿಲ್‌ಗಳು", payments: "ಪಾವತಿಗಳು", allStatuses: "ಎಲ್ಲಾ ಸ್ಥಿತಿಗಳು",
      billNumber: "ಬಿಲ್ ಸಂಖ್ಯೆ", billingPeriod: "ಬಿಲ್ಲಿಂಗ್ ಅವಧಿ", billAmount: "ಬಿಲ್ ಮೊತ್ತ", paymentStatus: "ಪಾವತಿ ಸ್ಥಿತಿ",
      action: "ಕ್ರಿಯೆ", viewBill: "ಬಿಲ್ ನೋಡಿ", transactionId: "ವಹಿವಾಟು ಐಡಿ", paymentDate: "ಪಾವತಿ ದಿನಾಂಕ",
      paymentMethod: "ಪಾವತಿ ವಿಧಾನ", amount: "ಮೊತ್ತ", noBills: "ಹುಡುಕಾಟಕ್ಕೆ ಹೊಂದುವ ಬಿಲ್‌ಗಳಿಲ್ಲ.", noPayments: "ಪಾವತಿ ದಾಖಲೆಗಳಿಲ್ಲ.",
      accountTitle: "ವಿದ್ಯುತ್ ಖಾತೆ", accountSubtitle: "ನಿಮ್ಮ ಸಂಪರ್ಕಿತ ಸೇವೆಯ ಖಾತೆ ಮತ್ತು ಮೀಟರ್ ವಿವರಗಳು.",
      accountDetails: "ಖಾತೆ ವಿವರಗಳು", consumerName: "ಗ್ರಾಹಕರ ಹೆಸರು", accountId: "BESCOM ಖಾತೆ ಐಡಿ", sampleNotice: "ಪ್ರಾತ್ಯಕ್ಷಿಕೆಗಾಗಿ ಮಾದರಿ BESCOM ಶೈಲಿಯ ಡೇಟಾ ಮಾತ್ರ. ಇದು ನೈಜ BESCOM ವ್ಯವಸ್ಥೆಗೆ ಸಂಪರ್ಕಗೊಂಡಿಲ್ಲ.",
      readingTitle: "ಮೀಟರ್ ಓದು ಸಲ್ಲಿಸಿ", currentReading: "ಪ್ರಸ್ತುತ ಮೀಟರ್ ಓದು", submitReading: "ಓದು ಸಲ್ಲಿಸಿ", readingHelp: "ಓದು ಹಿಂದಿನ ಓದಿಗಿಂತ ಕಡಿಮೆ ಇರಬಾರದು.",
      unitsToAdd: "ಬಳಸಿದ ಯೂನಿಟ್‌ಗಳು (1–1,000)", unitsRangeHelp: "1ರಿಂದ 1,000ರವರೆಗಿನ ಪೂರ್ಣ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ. ಹಿಂದಿನ ಓದಿನಿಂದ ಪ್ರಸ್ತುತ ಮೀಟರ್ ಓದನ್ನು ಲೆಕ್ಕಿಸಲಾಗುತ್ತದೆ.",
      meterReading: "ಮೀಟರ್ ಓದು",
      readingSaved: "ಮೀಟರ್ ಓದು ಯಶಸ್ವಿಯಾಗಿ ಉಳಿಸಲಾಗಿದೆ.", readingNotConfirmed: "ಈ ಓದನ್ನು ಉಳಿಸಲಾಗಿದೆ ಎಂದು ಬ್ಯಾಕೆಂಡ್ ದೃಢೀಕರಿಸಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.", signInBeforeReading: "ಮೀಟರ್ ಓದು ಸಲ್ಲಿಸುವ ಮೊದಲು ಸೈನ್ ಇನ್ ಮಾಡಿ.", generateNow: "ಬಿಲ್ ರಚಿಸಿ", billTitle: "ಪ್ರಸ್ತುತ ವಿದ್ಯುತ್ ಬಿಲ್", billSubtitle: "ನಿಮ್ಮ ಇತ್ತೀಚಿನ ವಿದ್ಯುತ್ ಬಿಲ್ ಪರಿಶೀಲಿಸಿ.",
      invoice: "ವಿದ್ಯುತ್ ಬಿಲ್", invoiceNumber: "ಇನ್ವಾಯ್ಸ್ ಸಂಖ್ಯೆ", billPeriod: "ಬಿಲ್ಲಿಂಗ್ ಅವಧಿ", billDate: "ಬಿಲ್ ದಿನಾಂಕ",
      consumerInformation: "ಗ್ರಾಹಕರ ಮಾಹಿತಿ", meterReadings: "ಮೀಟರ್ ಓದುಗಳು", previousReading: "ಹಿಂದಿನ ಓದು",
      currentReadingLabel: "ಪ್ರಸ್ತುತ ಓದು", units: "ಬಳಸಿದ ಯೂನಿಟ್‌ಗಳು", chargeBreakdown: "ಶುಲ್ಕ ವಿವರ", energyCharges: "ವಿದ್ಯುತ್ ಶುಲ್ಕ",
      fixedCharges: "ಸ್ಥಿರ ಶುಲ್ಕ", additionalCharges: "ಹೆಚ್ಚುವರಿ ಶುಲ್ಕ", taxes: "ತೆರಿಗೆಗಳು", previousDues: "ಹಿಂದಿನ ಬಾಕಿ",
      totalPayable: "ಒಟ್ಟು ಪಾವತಿಸಬೇಕಾದ ಮೊತ್ತ", printDownload: "ಮುದ್ರಿಸಿ / PDF ಡೌನ್‌ಲೋಡ್", noCurrentBill: "ಪ್ರಸ್ತುತ ಬಿಲ್ ಲಭ್ಯವಿಲ್ಲ.",
      noCurrentBillHelp: "ವಿದ್ಯುತ್ ಖಾತೆಯಿಂದ ಮೀಟರ್ ಓದು ಸಲ್ಲಿಸಿ, ನಂತರ ಬಿಲ್ ರಚಿಸಿ.",
      consumptionTitle: "ಬಳಕೆ ವಿವರಗಳು", consumptionPageSubtitle: "ಕಾಲಾನಂತರದಲ್ಲಿ ನಿಮ್ಮ ವಿದ್ಯುತ್ ಬಳಕೆಯನ್ನು ಪರಿಶೀಲಿಸಿ.",
      paymentTitle: "ಡೆಮೋ ಪಾವತಿ ಸಿಮ್ಯುಲೇಶನ್", paymentSubtitle: "ನೈಜ ಹಣ ವರ್ಗಾವಣೆ ಇಲ್ಲದೆ ಪಾವತಿ ಪ್ರಕ್ರಿಯೆಯನ್ನು ಪರೀಕ್ಷಿಸಿ.",
      outstanding: "ಒಟ್ಟು ಬಾಕಿ ಮೊತ್ತ", selectBill: "ಬಿಲ್ ಆಯ್ಕೆಮಾಡಿ", chooseBill: "ಪಾವತಿಸದ ಬಿಲ್ ಆಯ್ಕೆಮಾಡಿ",
      demoQrLabel: "ಡೆಮೋ ಪಾವತಿ QR", demoOnly: "ಡೆಮೋ ಮಾತ್ರ · ನೈಜ ಪಾವತಿಯಲ್ಲ",
      sandboxNotice: "ಡೆಮೋ ಪಾವತಿ ಸಿಮ್ಯುಲೇಶನ್ · ನೈಜ ಹಣ ವರ್ಗಾವಣೆಯಾಗುವುದಿಲ್ಲ",
      upiQrTitle: "ಡೆಮೋ ಪಾವತಿ QR",
      upiManualNotice: "ಈ QR ಡೆಮೋ ಪ್ರಕ್ರಿಯೆಗೆ ಮಾತ್ರ. ಇದು UPI ಪಾವತಿ ತೆರೆಯುವುದಿಲ್ಲ ಅಥವಾ ಹಣ ವರ್ಗಾಯಿಸುವುದಿಲ್ಲ.",
      upiQrCreated: "ಡೆಮೋ ಪಾವತಿ QR ಸಿದ್ಧವಾಗಿದೆ.",
      verifyPayment: "ಪಾವತಿ ಪ್ರಕ್ರಿಯೆಯಲ್ಲಿದೆ", paymentPending: "ನಿಮ್ಮ ಡೆಮೋ ಪಾವತಿ ಪ್ರಕ್ರಿಯೆಯಲ್ಲಿದೆ.",
      paymentReceipt: "ಪಾವತಿ ರಸೀದಿ", paymentReference: "ಪಾವತಿ ಉಲ್ಲೇಖ",
      amountPaid: "ಮೊತ್ತ", demoTransactionId: "ಡೆಮೋ ವಹಿವಾಟು ಐಡಿ",
      createQr: "ಸ್ಕ್ಯಾನ್ ಮಾಡಿ ಪಾವತಿಸಿ", createQrHelp: "ಡೆಮೋ QR ತೆರೆಯಿರಿ; ನಂತರ 30 ಸೆಕೆಂಡ್ ಸಿಮ್ಯುಲೇಶನ್ ಆರಂಭಿಸಲು “ನಾನು ಸ್ಕ್ಯಾನ್ ಮಾಡಿ ಪಾವತಿಸಿದ್ದೇನೆ” ಒತ್ತಿ.",
      scannedPaid: "ನಾನು ಸ್ಕ್ಯಾನ್ ಮಾಡಿ ಪಾವತಿಸಿದ್ದೇನೆ", secondsRemaining: "ಸೆಕೆಂಡುಗಳು ಉಳಿದಿವೆ",
      downloadInvoice: "ಇನ್ವಾಯ್ಸ್ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ", invoiceDownloadStarted: "ಇನ್ವಾಯ್ಸ್ ಡೌನ್‌ಲೋಡ್ ಆರಂಭವಾಗಿದೆ. ನಿಮ್ಮ ಬ್ರೌಸರ್ ಡೌನ್‌ಲೋಡ್‌ಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.",
      paymentAlreadyProcessing: "ಈ ಬಿಲ್‌ನ ಡೆಮೋ ಪಾವತಿ ಈಗಾಗಲೇ ಪ್ರಕ್ರಿಯೆಯಲ್ಲಿದೆ.",
      payByUpi: "UPI ಪಾವತಿ ಆಯ್ಕೆಗಳು", upiNote: "UPI PIN ಅಥವಾ ಕಾರ್ಡ್ ವಿವರಗಳನ್ನು ಕೇಳುವುದಿಲ್ಲ ಅಥವಾ ಸಂಗ್ರಹಿಸುವುದಿಲ್ಲ.",
      paymentInstructions: "ಪಾವತಿ ಸೂಚನೆಗಳು", instructionOne: "ಈ ಡೆಮೋಗಾಗಿ ಬಿಲ್ ಆಯ್ಕೆಮಾಡಿ.", instructionTwo: "ಡೆಮೋ QR ತೋರಿಸಲು ಸ್ಕ್ಯಾನ್ ಮಾಡಿ ಪಾವತಿಸಿ ಒತ್ತಿ.", instructionThree: "30 ಸೆಕೆಂಡ್ ಸಿಮ್ಯುಲೇಶನ್ ಆರಂಭಿಸಲು “ನಾನು ಸ್ಕ್ಯಾನ್ ಮಾಡಿ ಪಾವತಿಸಿದ್ದೇನೆ” ಒತ್ತಿ.",
      confirmDemo: "ಡೆಮೋ ಪಾವತಿ ಸಿಮ್ಯುಲೇಶನ್", confirmHelp: "ನೈಜ UPI ವಹಿವಾಟು ಅಥವಾ ಹಣ ವರ್ಗಾವಣೆ ನಡೆಯುವುದಿಲ್ಲ.",
      demoPaymentCreated: "ಡೆಮೋ QR ಸಿದ್ಧವಾಗಿದೆ. ಹಣ ವರ್ಗಾವಣೆಯಾಗುವುದಿಲ್ಲ.",
      paymentSuccess: "ಡೆಮೋ ಪಾವತಿ ಪೂರ್ಣಗೊಂಡಿದೆ. ನೈಜ ಹಣ ವರ್ಗಾವಣೆಯಾಗಿಲ್ಲ.", demoPaymentSuccess: "ಡೆಮೋ ಪಾವತಿ ಪೂರ್ಣಗೊಂಡಿದೆ.",
      paymentProcessing: "ಪ್ರಕ್ರಿಯೆಯಲ್ಲಿದೆ",
      paymentFailed: "ಪ್ರಾತ್ಯಕ್ಷಿಕೆ ಪಾವತಿ ವಿಫಲವಾಗಿದೆ.", paymentCancelled: "ಪ್ರಾತ್ಯಕ್ಷಿಕೆ ಪಾವತಿ ರದ್ದಾಗಿದೆ.",
      payStatus: "ಸ್ಥಿತಿ", transactionComplete: "ವಹಿವಾಟು ಐಡಿ", noUnpaidBill: "ಪಾವತಿಸಲು ಬಾಕಿ ಬಿಲ್‌ಗಳಿಲ್ಲ.",
      historyTitle: "ಪಾವತಿ ಇತಿಹಾಸ", historySubtitle: "ಪೂರ್ಣಗೊಂಡ ಮತ್ತು ಪ್ರಯತ್ನಿಸಿದ ಪಾವತಿಗಳ ದಾಖಲೆ.",
      billHistoryTitle: "ಬಿಲ್ ಇತಿಹಾಸ", billHistorySubtitle: "ನಿಮ್ಮ ಖಾತೆಯ ಎಲ್ಲಾ ವಿದ್ಯುತ್ ಬಿಲ್‌ಗಳು.",
      supportTitle: "ಬೆಂಬಲ ಟಿಕೆಟ್‌ಗಳು", supportSubtitle: "ಗ್ರಾಹಕ ಬೆಂಬಲಕ್ಕಾಗಿ ವಿನಂತಿ ರಚಿಸಿ ಮತ್ತು ಪರಿಶೀಲಿಸಿ.",
      createTicket: "ಬೆಂಬಲ ಟಿಕೆಟ್ ರಚಿಸಿ", subject: "ವಿಷಯ", category: "ವರ್ಗ", description: "ವಿವರಣೆ",
      selectCategory: "ವರ್ಗ ಆಯ್ಕೆಮಾಡಿ", billingHelp: "ಬಿಲ್ಲಿಂಗ್ ಪ್ರಶ್ನೆ", meterIssue: "ಮೀಟರ್ ಸಮಸ್ಯೆ", paymentIssue: "ಪಾವತಿ ಸಮಸ್ಯೆ",
      connectionIssue: "ಸಂಪರ್ಕ ಸಮಸ್ಯೆ", other: "ಇತರೆ", sendTicket: "ಟಿಕೆಟ್ ಸಲ್ಲಿಸಿ", myTickets: "ನಿಮ್ಮ ಟಿಕೆಟ್‌ಗಳು",
      reportTitle: "ಸಮಸ್ಯೆ ವರದಿ", reportSubtitle: "ಡೆಮೋ ಖಾತೆ ಅಥವಾ ಪೋರ್ಟಲ್ ಸಮಸ್ಯೆಯ ಬಗ್ಗೆ ತಿಳಿಸಿ.",
      reportSent: "ನಿಮ್ಮ ವರದಿ ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ.", issueType: "ಸಮಸ್ಯೆಯ ಪ್ರಕಾರ", issueDescription: "ಸಮಸ್ಯೆಯನ್ನು ವಿವರಿಸಿ",
      submitReport: "ವರದಿ ಸಲ್ಲಿಸಿ", profileTitle: "ಪ್ರೊಫೈಲ್", profileSubtitle: "ನಿಮ್ಮ ಗ್ರಾಹಕ ಪ್ರೊಫೈಲ್ ಮಾಹಿತಿ.",
      personalDetails: "ವೈಯಕ್ತಿಕ ವಿವರಗಳು", fullName: "ಪೂರ್ಣ ಹೆಸರು", email: "ಇಮೇಲ್ ವಿಳಾಸ", mobile: "ಮೊಬೈಲ್ ಸಂಖ್ಯೆ",
      saveProfile: "ಪ್ರೊಫೈಲ್ ಉಳಿಸಿ", profileSaved: "ಪ್ರೊಫೈಲ್ ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ.", signIn: "ಸೈನ್ ಇನ್",
      signOut: "ಸೈನ್ ಔಟ್", settingsTitle: "ಸಿಸ್ಟಮ್ ಸೆಟ್ಟಿಂಗ್‌ಗಳು", settingsSubtitle: "ಈ ಸಾಧನದ ಪೋರ್ಟಲ್ ಆದ್ಯತೆಗಳು.",
      language: "ಇಂಟರ್ಫೇಸ್ ಭಾಷೆ", notificationsSetting: "ಅಧಿಸೂಚನೆಗಳು", notificationsHelp: "ಖಾತೆ ಮತ್ತು ಬಿಲ್ಲಿಂಗ್ ನೆನಪಿಸುವಿಕೆಗಳನ್ನು ತೋರಿಸಿ.",
      saveSettings: "ಸೆಟ್ಟಿಂಗ್‌ಗಳನ್ನು ಉಳಿಸಿ", settingsSaved: "ಸೆಟ್ಟಿಂಗ್‌ಗಳು ಉಳಿಸಲಾಗಿದೆ.", searchPlaceholder: "ಬಿಲ್ ಮತ್ತು ಪಾವತಿ ಹುಡುಕಿ",
      off: "ಆಫ್", profileLocalOnly: "ಪ್ರೊಫೈಲ್ ಬದಲಾವಣೆಗಳು ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಮಾತ್ರ ಉಳಿಸಲಾಗುತ್ತವೆ.",
      all: "ಎಲ್ಲಾ", paid: "ಪಾವತಿಸಲಾಗಿದೆ", unpaid: "ಪಾವತಿಸಿಲ್ಲ", pending: "ಬಾಕಿ", processing: "ಪ್ರಕ್ರಿಯೆಯಲ್ಲಿದೆ", failed: "ವಿಫಲ", success: "ಯಶಸ್ವಿ",
      overdue: "ಅವಧಿ ಮೀರಿದೆ", view: "ವೀಕ್ಷಿಸಿ", open: "ತೆರೆದಿದೆ", closed: "ಮುಚ್ಚಲಾಗಿದೆ", todayShort: "ಇಂದು",
      signInTitle: "ನಿಮ್ಮ ಖಾತೆಗೆ ಸಂಪರ್ಕಿಸಿ", signInDescription: "eBill APIಯಿಂದ ನಿಮ್ಮ ಬಿಲ್‌ಗಳನ್ನು ಪಡೆಯಲು ಸೈನ್ ಇನ್ ಮಾಡಿ.",
      authHeadline: "ನಿಮ್ಮ ವಿದ್ಯುತ್ ಖಾತೆಯನ್ನು ಸುಲಭವಾಗಿ ನಿರ್ವಹಿಸಿ.",
      authBody: "ನಿಮ್ಮ ಖಾತೆ, ಬಿಲ್‌ಗಳು, ಬಳಕೆ ಮತ್ತು ಪಾವತಿ ಇತಿಹಾಸವನ್ನು ನೋಡಲು ಸೈನ್ ಇನ್ ಮಾಡಿ.",
      authFormTitle: "eBill ಗೆ ಸ್ವಾಗತ",
      authRegisterTitle: "ನಿಮ್ಮ eBill ಖಾತೆ ರಚಿಸಿ",
      authFormSubtitle: "ನಿಮ್ಮ ವಿದ್ಯುತ್ ಖಾತೆಯನ್ನು ಪ್ರವೇಶಿಸಲು ಸೈನ್ ಇನ್ ಮಾಡಿ.",
      registerSubtitle: "ನಿಮ್ಮ ವಿದ್ಯುತ್ ಸೇವೆಯನ್ನು ನಿರ್ವಹಿಸಲು ಖಾತೆ ರಚಿಸಿ.",
      otpLoginSubtitle: "ನಿಮ್ಮ ಇಮೇಲ್ ನಮೂದಿಸಿ; ಸೈನ್-ಇನ್ ಕೋಡ್ ಕಳುಹಿಸಲಾಗುತ್ತದೆ.",
      authOtpTitle: "ನಿಮ್ಮ ಇಮೇಲ್ ಪರಿಶೀಲಿಸಿ",
      authOtpSubtitle: "ಕಳುಹಿಸಿದ 6 ಅಂಕಿಯ ಕೋಡ್ ನಮೂದಿಸಿ",
      otp: "ಒನ್-ಟೈಮ್ ಕೋಡ್",
      otpPlaceholder: "6 ಅಂಕಿಯ ಕೋಡ್ ನಮೂದಿಸಿ",
      usePassword: "ಪಾಸ್‌ವರ್ಡ್ ಬಳಸಿ",
      useOtp: "OTP ಬಳಸಿ",
      sendCode: "OTP ಕಳುಹಿಸಿ",
      resendCode: "ಮತ್ತೆ ಕೋಡ್ ಕಳುಹಿಸಿ",
      changeEmail: "ಇಮೇಲ್ ಬದಲಾಯಿಸಿ",
      verifyCreate: "ಪರಿಶೀಲಿಸಿ ಮತ್ತು ಖಾತೆ ರಚಿಸಿ",
      verifySignIn: "ಪರಿಶೀಲಿಸಿ ಮತ್ತು ಸೈನ್ ಇನ್ ಮಾಡಿ",
      otpExpiry: "ನಿಮ್ಮ ಕೋಡ್ 10 ನಿಮಿಷಗಳಲ್ಲಿ ಅವಧಿ ಮುಗಿಯುತ್ತದೆ.",
      registrationCodeSent: "ಪರಿಶೀಲನಾ ಕೋಡ್ ಕಳುಹಿಸಲಾಗಿದೆ. ಪರಿಶೀಲನೆಯ ನಂತರವೇ ಖಾತೆ ರಚಿಸಲಾಗುತ್ತದೆ.",
      loginCodeSent: "ಖಾತೆ ಇದ್ದರೆ ಸೈನ್-ಇನ್ ಕೋಡ್ ಕಳುಹಿಸಲಾಗಿದೆ.",
      codeResent: "ಹೊಸ ಪರಿಶೀಲನಾ ಕೋಡ್ ಕಳುಹಿಸಲಾಗಿದೆ.",
      authFooter: "ಸುರಕ್ಷಿತ ಸೈನ್ ಇನ್ · ನಿಮ್ಮ ಪಾಸ್‌ವರ್ಡ್ ರಕ್ಷಿತವಾಗಿದೆ",
      authDemoNote: "ಇದು ಪ್ರಾತ್ಯಕ್ಷಿಕೆ ಪೋರ್ಟಲ್. ನಿಮ್ಮ ಖಾತೆ ವಿವರಗಳನ್ನು ಪಡೆಯಲು ಸೈನ್ ಇನ್ ಮಾಡಿ.",
      authBrandKicker: "eBill · ವಿದ್ಯುತ್ ಬಿಲ್ಲಿಂಗ್ ಪೋರ್ಟಲ್",
      authBenefitBills: "ವಿದ್ಯುತ್ ಬಿಲ್‌ಗಳನ್ನು ವೀಕ್ಷಿಸಿ",
      authBenefitUsage: "ವಿದ್ಯುತ್ ಬಳಕೆಯನ್ನು ಗಮನಿಸಿ",
      authBenefitPayments: "ಆನ್‌ಲೈನ್ ಪಾವತಿಸಿ",
      authBenefitHistory: "ಪಾವತಿ ಇತಿಹಾಸ ಪರಿಶೀಲಿಸಿ",
      register: "ಖಾತೆ ರಚಿಸಿ", login: "ಸೈನ್ ಇನ್", password: "ಪಾಸ್‌ವರ್ಡ್", confirmPassword: "ಪಾಸ್‌ವರ್ಡ್ ದೃಢೀಕರಿಸಿ", accountIdField: "ಖಾತೆ ಐಡಿ",
      mobileField: "ಮೊಬೈಲ್ ಸಂಖ್ಯೆ", optional: "ಐಚ್ಛಿಕ", signedIn: "ಯಶಸ್ವಿಯಾಗಿ ಸೈನ್ ಇನ್ ಆಗಿದೆ.", registered: "ಖಾತೆ ನೋಂದಾಯಿಸಲಾಗಿದೆ. ಈಗ ಸೈನ್ ಇನ್ ಮಾಡಿ.",
      generatedIdsNotice: "ಐಚ್ಛಿಕ · ಖಾತೆ ಐಡಿ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ರಚಿಸಲು ಖಾಲಿ ಬಿಡಿ.",
      rememberMe: "ನನ್ನನ್ನು ನೆನಪಿಡಿ", forgotPassword: "ಪಾಸ್‌ವರ್ಡ್ ಮರೆತಿರಾ?", showPassword: "ತೋರಿಸಿ", hidePassword: "ಮರೆಮಾಡಿ",
      passwordMismatch: "ಪಾಸ್‌ವರ್ಡ್‌ಗಳು ಹೊಂದಿಕೆಯಾಗುತ್ತಿಲ್ಲ.",
      privacyPolicy: "ಗೌಪ್ಯತಾ ನೀತಿ", termsConditions: "ನಿಯಮಗಳು ಮತ್ತು ಷರತ್ತುಗಳು", contactSupport: "ಬೆಂಬಲವನ್ನು ಸಂಪರ್ಕಿಸಿ", helpCentre: "ಸಹಾಯ ಕೇಂದ್ರ",
      forgotPasswordInfo: "ಈ ಪ್ರಾತ್ಯಕ್ಷಿಕೆಯಲ್ಲಿ ಪಾಸ್‌ವರ್ಡ್ ಮರುಪಡೆಯುವಿಕೆ ಲಭ್ಯವಿಲ್ಲ. ಸಹಾಯಕ್ಕಾಗಿ ಪೋರ್ಟಲ್ ನಿರ್ವಾಹಕರನ್ನು ಸಂಪರ್ಕಿಸಿ.",
      privacyInfo: "ಈ ಪ್ರಾತ್ಯಕ್ಷಿಕೆ ಪೋರ್ಟಲ್ ಮಾದರಿ ಬಿಲ್ಲಿಂಗ್ ಡೇಟಾವನ್ನು ಬಳಸುತ್ತದೆ. ನೈಜ ಪಾವತಿ ವಿವರಗಳು ಅಥವಾ ಸೂಕ್ಷ್ಮ ಖಾತೆ ರುಜುವಾತುಗಳನ್ನು ನಮೂದಿಸಬೇಡಿ.",
      termsInfo: "ಈ ಪೋರ್ಟಲ್ ಪ್ರಾತ್ಯಕ್ಷಿಕೆಗಾಗಿ ಮಾತ್ರ. ಮಾದರಿ ಬಿಲ್‌ಗಳು ಮತ್ತು ಪಾವತಿಗಳು ನೈಜ ಸೇವೆಗಳು ಅಥವಾ ವಹಿವಾಟುಗಳಲ್ಲ.",
      supportInfo: "ಈ ಪ್ರಾತ್ಯಕ್ಷಿಕೆ ಪೋರ್ಟಲ್‌ಗೆ ಬೆಂಬಲ ಸಂಪರ್ಕ ವಿವರಗಳನ್ನು ಹೊಂದಿಸಲಾಗಿಲ್ಲ.",
      helpInfo: "ಹೆಸರು ಮತ್ತು ಇಮೇಲ್ ಬಳಸಿ ಖಾತೆ ರಚಿಸಿ; ನಂತರ ಮಾದರಿ ಬಿಲ್‌ಗಳು, ಖಾತೆ ವಿವರಗಳು ಮತ್ತು ಪಾವತಿ ಇತಿಹಾಸವನ್ನು ವೀಕ್ಷಿಸಲು ಸೈನ್ ಇನ್ ಮಾಡಿ.",
      apiUnavailable: "APIಗೆ ಸಂಪರ್ಕಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಖಾತೆ ವಿವರಗಳನ್ನು ಖಾಲಿ ಬಿಡಲಾಗಿದೆ.", signedOut: "ಸೈನ್ ಔಟ್ ಆಗಿದೆ.",
      notificationTitle: "ಖಾತೆ ನೆನಪಿಸುವಿಕೆಗಳು", notificationBody: "ಮಾದರಿ ನೆನಪಿಸುವಿಕೆಗಳು ತೋರಿಸಲಾಗುತ್ತಿದೆ. ನಿಮ್ಮ ಖಾತೆಯ ಮಾಹಿತಿಗಾಗಿ ಸೈನ್ ಇನ್ ಮಾಡಿ.",
      dueSoon: "ನಿಮ್ಮ ಪ್ರಸ್ತುತ ಬಿಲ್‌ನ ಪಾವತಿ ದಿನಾಂಕ ಹತ್ತಿರದಲ್ಲಿದೆ.", needLogin: "ನಿಮ್ಮ ಖಾತೆಯೊಂದಿಗೆ ಸಿಂಕ್ ಮಾಡಲು ಸೈನ್ ಇನ್ ಮಾಡಿ. ಈ ಪರದೆ ಪ್ರಾತ್ಯಕ್ಷಿಕೆ ಮೋಡ್‌ನಲ್ಲಿದೆ.",
      noData: "ಡೇಟಾ ಲಭ್ಯವಿಲ್ಲ.", save: "ಉಳಿಸಿ", cancel: "ರದ್ದುಮಾಡಿ", close: "ಮುಚ್ಚಿ", remove: "ತೆಗೆದುಹಾಕಿ",
      madeFor: "ಸ್ಮಾರ್ಟ್ ವಿದ್ಯುತ್ ಬಿಲ್ಲಿಂಗ್ ಮತ್ತು ನಿರ್ವಹಣೆ"
    }
  };

  const icons = {
    overview: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>',
    account: '<path d="M4 20V5l8-3 8 3v15"/><path d="M2 20h20M9 8h1m4 0h1m-6 4h1m4 0h1m-5 8v-4h3v4"/>',
    bill: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6m-6 4h6m-6 4h3"/>',
    payment: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18m-13 5h4"/>',
    chart: '<path d="M4 19V5m0 14h17"/><path d="m7 15 4-4 3 2 5-6"/>',
    history: '<path d="M3 12a9 9 0 1 0 2.6-6.4L3 8"/><path d="M3 3v5h5m4-1v5l3 2"/>',
    ticket: '<path d="M4 5h16v5a2 2 0 0 0 0 4v5H4v-5a2 2 0 0 0 0-4z"/><path d="M13 8v2m0 4v2"/>',
    alert: '<path d="M12 3 2.7 20h18.6z"/><path d="M12 9v4m0 3h.01"/>',
    profile: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.6a8 8 0 0 1-1.5.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.5-.9l-1.7.6L6.3 16l1.4-1.1a7 7 0 0 1 0-1.8L6.3 12l1.4-2.4 1.7.6a8 8 0 0 1 1.5-.9l.3-1.8H14l.3 1.8a8 8 0 0 1 1.5.9l1.7-.6 1.4 2.4-1.4 1.1a7 7 0 0 1-.1 1.9Z"/>',
    bolt: '<path d="m13 2-9 12h7l-1 8 10-13h-7z"/>',
    wallet: '<rect x="3" y="5" width="18" height="15" rx="2"/><path d="M3 8h18m-5 6h.01"/>',
    meter: '<circle cx="12" cy="13" r="8"/><path d="M12 13 16 9m-4-4v2m-8 6h2m12 0h2M8 21h8"/>',
    user: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/>'
  };

  const t = (key) => (translations[state.lang] && translations[state.lang][key]) || translations.en[key] || key;
  const money = (value) => new Intl.NumberFormat(state.lang === "kn" ? "en-IN" : "en-IN", {
    style: "currency", currency: "INR", maximumFractionDigits: 2
  }).format(Number(value) || 0);
  const date = (value) => value ? new Date(value).toLocaleDateString(state.lang === "kn" ? "kn-IN" : "en-IN", {
    day: "2-digit", month: "short", year: "numeric"
  }) : "—";
  const initials = (name) => String(name || "EB").trim().split(/\s+/).slice(0, 2).map((part) => part[0] || "").join("").toUpperCase();
  const esc = (value) => String(value == null ? "" : value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[char]));
  const icon = (name) => `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[name] || icons.overview}</svg>`;

  const state = {
    lang: localStorage.getItem("ebill-lang") || "en",
    page: "overview",
    range: "thisMonth",
    chartRange: "year",
    search: "",
    billFilter: "all",
    token: localStorage.getItem("ebill-remembered-token") || sessionStorage.getItem("ebill-token") || "",
    authMode: "login",
    authLoginMethod: "password",
    registrationChallengeId: "",
    loginChallengeId: "",
    authPendingEmail: "",
    user: JSON.parse(localStorage.getItem("ebill-user") || "null") || {
      full_name: "", email: "", mobile_number: ""
    },
    account: {
      account_id: "", consumer_name: "", meter_number: "",
      connection_type: "", previous_reading: null, previous_dues: null,
      has_pending_reading: false, sample_data: false
    },
    readings: [],
    bills: [],
    payments: [],
    selectedBill: "",
    pendingPayment: null,
    tickets: JSON.parse(localStorage.getItem("ebill-tickets") || "[]"),
    toastTimer: null
  };
  let readingSubmitting = false;
  let paymentPollTimer = null;
  let paymentPollInFlight = false;
  let paymentPollErrorShown = false;

  const navPrimary = [
    ["overview", "overview"], ["account", "electricityAccount"], ["bill", "generateBill"],
    ["payment", "makePayment"], ["chart", "consumptionDetails"], ["history", "paymentHistory"],
    ["bill", "billHistory"], ["ticket", "supportTicket"], ["alert", "reportIssue"], ["profile", "profile"]
  ];

  async function api(path, options = {}) {
    const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
    if (state.token) headers.Authorization = `Bearer ${state.token}`;
    const response = await fetch(`${API_BASE}/api${path}`, { ...options, cache: "no-store", headers });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const error = new Error(data.error || `Request failed (${response.status})`);
      error.status = response.status;
      throw error;
    }
    return data;
  }

  function toast(message, error = false) {
    const region = document.getElementById("toast-region");
    const item = document.createElement("div");
    item.className = `toast${error ? " error" : ""}`;
    item.textContent = message;
    region.appendChild(item);
    window.setTimeout(() => item.remove(), 3800);
  }

  function applyTranslations() {
    document.documentElement.lang = state.lang === "kn" ? "kn" : "en";
    document.querySelectorAll("[data-i18n]").forEach((element) => {
      const key = element.dataset.i18n;
      if (translations[state.lang][key]) element.textContent = translations[state.lang][key];
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
      element.placeholder = t(element.dataset.i18nPlaceholder);
    });
  }

  function navLink(item) {
    const [iconName, labelKey] = item;
    const destinations = {
      overview: "overview", electricityAccount: "account", generateBill: "current-bill",
      makePayment: "payment", consumptionDetails: "consumption", paymentHistory: "payment-history",
      billHistory: "bill-history", supportTicket: "support", reportIssue: "report",
      profile: "profile", settings: "settings"
    };
    const page = destinations[labelKey];
    return `<a href="#${page}" class="nav-link${state.page === page ? " active" : ""}" data-action="navigate" data-page="${page}">${icon(iconName)}<span>${t(labelKey)}</span></a>`;
  }

  function renderShell() {
    document.getElementById("side-nav").innerHTML = navPrimary.map(navLink).join("");
    document.getElementById("bottom-nav").innerHTML = navLink(["settings", "settings"]);
    const name = state.user.full_name || "—";
    document.getElementById("top-name").textContent = name;
    document.getElementById("top-avatar").textContent = initials(name);
    document.getElementById("top-account-type").textContent = state.account.connection_type
      ? state.account.connection_type === "commercial" ? t("commercialConsumer") : t("domesticConsumer")
      : "—";
    document.getElementById("sidebar-state-title").textContent = state.account.account_id
      ? state.account.sample_data ? t("demoPortal") : t("connectedAccount")
      : t("noAccount");
    document.getElementById("sidebar-state-detail").textContent = state.account.account_id
      ? state.account.sample_data ? t("sampleData") : t("accountDetails")
      : t("signInToLoad");
    document.querySelector(".notification-button").setAttribute("aria-label", t("notificationsLabel"));
    document.getElementById("language-select").value = state.lang;
    document.getElementById("global-search").value = state.search;
    applyTranslations();
  }

  function heading(title, subtitle, actions = "", eyebrow = "") {
    return `<div class="page-heading"><div>${eyebrow ? `<div class="eyebrow">${eyebrow}</div>` : ""}<h1>${title}</h1><p>${subtitle}</p></div>${actions ? `<div class="heading-actions">${actions}</div>` : ""}</div>`;
  }

  function sampleNotice() {
    return `<div class="sample-banner">${icon("alert")}<span>${t("sampleNotice")}</span></div>`;
  }

  function actionButton(label, action, options = {}) {
    const cls = options.primary ? "button button-primary" : "button";
    return `<button class="${cls}" data-action="${action}"${options.page ? ` data-page="${options.page}"` : ""}${options.bill ? ` data-bill="${esc(options.bill)}"` : ""}>${options.icon ? icon(options.icon) : ""}${label}</button>`;
  }

  function statPanel(title, main, iconName, metaA, metaB, mainSuffix = "") {
    return `<section class="stat-panel"><div class="panel-heading"><span class="stat-title">${title}</span><span class="stat-icon">${icon(iconName)}</span></div><div class="stat-primary">${main}${mainSuffix}</div><div class="stat-meta"><div class="stat-meta-item"><span>${metaA[0]}</span><strong>${metaA[1]}</strong></div><div class="stat-meta-item"><span>${metaB[0]}</span><strong>${metaB[1]}</strong></div></div></section>`;
  }

  function currentBill() {
    return state.bills.find((bill) => bill.id === state.selectedBill) || state.bills[0];
  }

  function periodLabel(bill) {
    if (bill.period_start && bill.period_end) return `${date(bill.period_start)} – ${date(bill.period_end)}`;
    return bill.period || date(bill.created_at);
  }

  function renderStats() {
    const bill = currentBill();
    const unpaid = state.bills.filter((item) => item.payment_status !== "PAID");
    const outstanding = unpaid.reduce((sum, item) => sum + Number(item.total_amount), 0);
    const lastPaid = state.bills.find((item) => item.payment_status === "PAID");
    const currentUnits = bill ? Number(bill.units_consumed) : null;
    const accountPresent = Boolean(state.account.account_id);
    return `<div class="stats-grid">
      ${statPanel(t("billSummary"), bill ? money(bill.total_amount) : "—", "bill", [t("unitsConsumed"), bill ? `${currentUnits} kWh` : "—"], [t("lastBillAmount"), lastPaid ? money(lastPaid.total_amount) : "—"])}
      ${statPanel(t("pendingPayments"), unpaid.length ? money(outstanding) : "—", "wallet", [t("pendingBills"), unpaid.length ? String(unpaid.length) : "—"], [t("dueDate"), bill ? date(bill.due_date) : "—"])}
      ${statPanel(t("consumptionSummary"), currentUnits == null ? "—" : `${currentUnits} <small>kWh</small>`, "chart", [t("currentMonthUnits"), bill ? `${currentUnits} kWh` : "—"], [t("previousMonthUnits"), lastPaid ? `${lastPaid.units_consumed} kWh` : "—"])}
      ${statPanel(t("accountInformation"), accountPresent ? t("active") : "—", "meter", [t("meterNumber"), state.account.meter_number || "—"], [t("connectionType"), state.account.connection_type ? t(state.account.connection_type === "commercial" ? "commercial" : "domestic") : "—"])}
    </div>`;
  }

  function renderChartPanel() {
    const hasBills = state.bills.length > 0;
    return `<section class="panel"><div class="panel-title-row"><div><h2>${t("electricityConsumption")}</h2><p>${t("consumptionSubtitle")}</p></div><div class="chart-period">${["year", "month", "week"].map((range) => `<button class="${state.chartRange === range ? "active" : ""}" data-action="chart-range" data-range="${range}">${t(range)}</button>`).join("")}</div></div>
      ${hasBills
        ? `<div class="chart-legend"><span class="legend-key"><i></i>${t("unitsConsumed")}</span><span>${t("kwh")}</span></div><div class="chart-grid"><div class="chart-box"><div class="chart-label">${t("monthlyConsumption")}</div><canvas id="monthly-chart" aria-label="${t("monthlyConsumption")}"></canvas></div><div class="chart-box"><div class="chart-label">${t("dailyConsumption")}</div><div class="empty-state">${t("noData")}</div></div></div>`
        : `<div class="empty-state">${t("noData")}</div>`}
    </section>`;
  }

  function statusLabel(status) {
    const key = String(status || "").toLowerCase();
    const translationKey = ["paid", "success", "unpaid", "processing", "failed", "cancelled", "open", "closed"].includes(key)
      ? key
      : "pending";
    return `<span class="status status-${esc(key)}">${t(translationKey)}</span>`;
  }

  function filteredBills() {
    let rows = [...state.bills];
    if (state.billFilter === "paid") rows = rows.filter((bill) => bill.payment_status === "PAID");
    if (state.billFilter === "unpaid") rows = rows.filter((bill) => bill.payment_status !== "PAID");
    const query = state.search.toLowerCase();
    if (query) rows = rows.filter((bill) => `${bill.bill_number} ${bill.period || ""} ${bill.total_amount} ${bill.payment_status}`.toLowerCase().includes(query));
    return rows;
  }

  function billTable(rows = filteredBills(), compact = false) {
    return `<div class="table-wrap"><table><thead><tr><th>${t("billNumber")}</th><th>${t("billingPeriod")}</th><th>${t("billAmount")}</th><th>${t("dueDate")}</th><th>${t("paymentStatus")}</th><th>${t("action")}</th></tr></thead><tbody>${rows.length ? rows.slice(0, compact ? 4 : undefined).map((bill) => `<tr><td><strong>${esc(bill.bill_number)}</strong></td><td>${esc(periodLabel(bill))}</td><td>${money(bill.total_amount)}</td><td>${date(bill.due_date)}</td><td>${statusLabel(bill.payment_status)}</td><td><button class="table-link" data-action="view-bill" data-bill="${esc(bill.id)}">${t("viewBill")}</button>${bill.payment_status !== "PAID" ? ` <button class="table-link" data-action="pay-bill" data-bill="${esc(bill.id)}">${t("payNow")}</button>` : ""}</td></tr>`).join("") : `<tr><td colspan="6" class="empty-state">${t("noBills")}</td></tr>`}</tbody></table></div>`;
  }

  function paymentTable(rows = state.payments, compact = false) {
    const query = state.search.toLowerCase();
    const filtered = query ? rows.filter((row) => `${row.transaction_id || ""} ${row.bill_number || ""} ${row.status} ${row.method || ""}`.toLowerCase().includes(query)) : rows;
    return `<div class="table-wrap"><table><thead><tr><th>${t("transactionId")}</th><th>${t("billNumber")}</th><th>${t("paymentDate")}</th><th>${t("paymentMethod")}</th><th>${t("amount")}</th><th>${t("paymentStatus")}</th><th>${t("action")}</th></tr></thead><tbody>${filtered.length ? filtered.slice(0, compact ? 4 : undefined).map((payment) => `<tr><td><strong>${esc(payment.transaction_id || payment.payment_reference)}</strong></td><td>${esc(payment.bill_number || "—")}</td><td>${date(payment.confirmed_at || payment.created_at)}</td><td>${esc(payment.method || "Demo Payment Simulation")}</td><td>${money(payment.amount)}</td><td>${statusLabel(payment.status)}</td><td><button class="table-link" data-action="payment-detail" data-reference="${esc(payment.payment_reference || payment.transaction_id)}">${t("view")}</button>${payment.status === "SUCCESS" && String(payment.payment_reference || "").startsWith("DEMO-") ? ` <button class="table-link" data-action="download-invoice" data-reference="${esc(payment.payment_reference)}">${t("downloadInvoice")}</button>` : ""}</td></tr>`).join("") : `<tr><td colspan="7" class="empty-state">${t("noPayments")}</td></tr>`}</tbody></table></div>`;
  }

  function renderDashboard() {
    const action = `${actionButton(t("payNow"), "navigate", { page: "payment", primary: true, icon: "wallet" })}${actionButton(t("viewCurrentBill"), "navigate", { page: "current-bill", icon: "bill" })}`;
    const ranges = ["today", "yesterday", "thisWeek", "thisMonth", "lastMonth", "thisYear", "allTime"];
    return `${heading(`${t("welcome")}${state.user.full_name ? `, ${esc(state.user.full_name.split(" ")[0])}` : ""}`, t("overviewSubtitle"), action)}
      ${state.account.sample_data ? sampleNotice() : ""}
      <div class="period-row"><span class="period-label">${t("performance")}</span><div class="period-switch">${ranges.map((range) => `<button class="period-option${state.range === range ? " active" : ""}" data-action="range" data-range="${range}">${t(range)}</button>`).join("")}</div></div>
      ${renderStats()}${renderChartPanel()}
      <section class="panel table-panel"><div class="table-head"><h2>${t("bills")}</h2><div class="table-tools">${actionButton(t("view"), "navigate", { page: "bill-history" })}</div></div>${billTable(undefined, true)}</section>
      <section class="panel table-panel"><div class="table-head"><h2>${t("payments")}</h2><div class="table-tools">${actionButton(t("view"), "navigate", { page: "payment-history" })}</div></div>${paymentTable(undefined, true)}</section>`;
  }

  function renderAccount() {
    const hasPendingReading = !!(state.account.has_pending_reading || state.readings.length);
    return `${heading(t("accountTitle"), t("accountSubtitle"), "", t("account"))}${state.account.sample_data ? sampleNotice() : ""}
      <div class="two-column"><section class="panel"><div class="panel-title-row"><div><h2>${t("accountDetails")}</h2><p>${t("accountId")}: ${esc(state.account.account_id || "—")}</p></div><span class="status">${state.account.account_id ? t("active") : "—"}</span></div>
      <dl class="detail-list">
        <div class="detail-row"><dt>${t("consumerName")}</dt><dd>${esc(state.account.consumer_name || state.user.full_name || "—")}</dd></div>
        <div class="detail-row"><dt>${t("accountId")}</dt><dd>${esc(state.account.account_id || "—")}</dd></div>
        <div class="detail-row"><dt>${t("meterNumber")}</dt><dd>${esc(state.account.meter_number || "—")}</dd></div>
        <div class="detail-row"><dt>${t("meterReading")}</dt><dd>${state.account.previous_reading == null ? "—" : `${Number(state.account.previous_reading).toLocaleString()} kWh`}</dd></div>
        <div class="detail-row"><dt>${t("connectionType")}</dt><dd>${state.account.connection_type ? t(state.account.connection_type === "commercial" ? "commercial" : "domestic") : "—"}</dd></div>
        <div class="detail-row"><dt>${t("previousReading")}</dt><dd>${state.account.previous_reading == null ? "—" : `${Number(state.account.previous_reading).toLocaleString()} kWh`}</dd></div>
        <div class="detail-row"><dt>${t("outstandingAmount")}</dt><dd>${state.account.previous_dues == null ? "—" : money(state.account.previous_dues)}</dd></div>
      </dl></section>
      <section class="panel"><div class="panel-title-row"><div><h2>${t("readingTitle")}</h2><p>${t("readingHelp")}</p></div><span class="stat-icon">${icon("meter")}</span></div>
      <div class="field-hint" style="margin-bottom:12px">${t("meterNumber")}: ${esc(state.account.meter_number || "—")}<br>${t("meterReading")}: ${state.account.previous_reading == null ? "—" : `${Number(state.account.previous_reading).toLocaleString()} kWh`}</div>
      <form id="reading-form"><div class="field"><label for="units-consumed">${t("unitsToAdd")}</label><input id="units-consumed" name="units_consumed" type="number" min="1" max="1000" step="1" required></div><div class="field-hint" style="margin-top:8px">${t("previousReading")}: ${state.account.previous_reading == null ? "—" : `${Number(state.account.previous_reading).toLocaleString()} kWh`}</div><div class="field-hint">${t("unitsRangeHelp")}</div><div class="form-actions"><button class="button button-primary" type="submit" ${state.account.account_id ? "" : "disabled"}>${t("submitReading")}</button>${state.account.account_id ? "" : `<button class="button" type="button" data-action="open-auth">${t("signIn")}</button>`}</div></form>${hasPendingReading ? `<div class="form-actions"><button class="button button-primary" type="button" data-action="generate-bill">${t("generateNow")}</button></div>` : ""}</section></div>`;
  }

  function renderInvoice() {
    const bill = currentBill();
    if (!bill) {
      const hasPendingReading = !!(state.account.has_pending_reading || state.readings.length);
      const nextAction = hasPendingReading
        ? actionButton(t("generateNow"), "generate-bill", { primary: true })
        : actionButton(t("electricityAccount"), "navigate", { page: "account" });
      const message = hasPendingReading ? t("readingSaved") : t("noCurrentBillHelp");
      return `${heading(t("billTitle"), t("billSubtitle"))}<section class="panel empty-state">${t("noCurrentBill")}<br><br>${message}<br><br>${nextAction}</section>`;
    }
    const consumer = state.account.consumer_name || state.user.full_name;
    const receipt = state.payments.find((payment) =>
      payment.bill_id === bill.id
      && payment.status === "SUCCESS"
      && String(payment.payment_reference || "").startsWith("DEMO-")
    );
    const receiptButton = receipt
      ? `<button class="button button-primary" data-action="download-invoice" data-reference="${esc(receipt.payment_reference)}">${t("downloadInvoice")}</button>`
      : "";
    return `${heading(t("billTitle"), t("billSubtitle"), `${actionButton(t("generateBill"), "generate-bill", { icon: "bill" })}${actionButton(t("printDownload"), "print", { icon: "bill" })}${receiptButton}${bill.payment_status !== "PAID" ? actionButton(t("payNow"), "pay-bill", { bill: bill.id, primary: true, icon: "wallet" }) : statusLabel("PAID")}`)}
      ${state.account.sample_data ? sampleNotice() : ""}
      <article class="panel invoice" id="invoice">
        <div class="invoice-head"><div class="invoice-brand">eBill<small>${t("madeFor")}<br>Electricity distribution customer portal</small></div><div class="invoice-number"><strong>${t("invoice")}</strong><span>${t("invoiceNumber")}: ${esc(bill.bill_number)}</span><br><span>${t("billDate")}: ${date(bill.created_at)}</span></div></div>
        <div class="invoice-parties"><div><h3>${t("consumerInformation")}</h3><p><strong>${esc(consumer)}</strong></p><p>${t("accountId")}: ${esc(state.account.account_id)}</p><p>${t("meterNumber")}: ${esc(state.account.meter_number)}</p><p>${t("connectionType")}: ${t(state.account.connection_type === "commercial" ? "commercial" : "domestic")}</p></div><div><h3>${t("billPeriod")}</h3><p>${esc(periodLabel(bill))}</p><p>${t("dueDate")}: <strong>${date(bill.due_date)}</strong></p><p>${t("paymentStatus")}: ${statusLabel(bill.payment_status)}</p></div></div>
        <h3 class="invoice-section-title">${t("meterReadings")}</h3><div class="table-wrap"><table><thead><tr><th>${t("previousReading")}</th><th>${t("currentReadingLabel")}</th><th>${t("units")}</th></tr></thead><tbody><tr><td>${bill.previous_reading == null ? "—" : `${Number(bill.previous_reading).toLocaleString()} kWh`}</td><td>${bill.current_reading == null ? "—" : `${Number(bill.current_reading).toLocaleString()} kWh`}</td><td><strong>${Number(bill.units_consumed).toLocaleString()} kWh</strong></td></tr></tbody></table></div>
        <h3 class="invoice-section-title" style="margin-top:20px">${t("chargeBreakdown")}</h3><div class="table-wrap"><table><tbody><tr><td>${t("energyCharges")}</td><td>${money(bill.energy_charges)}</td></tr><tr><td>${t("fixedCharges")}</td><td>${money(bill.fixed_charges)}</td></tr><tr><td>${t("additionalCharges")}</td><td>${money(bill.additional_charges)}</td></tr><tr><td>${t("taxes")}</td><td>${money(bill.taxes)}</td></tr><tr><td>${t("previousDues")}</td><td>${money(bill.previous_dues)}</td></tr></tbody></table></div>
        <div class="invoice-total"><span>${t("totalPayable")}</span><strong>${money(bill.total_amount)}</strong></div>
      </article>
      ${receipt ? `<article class="panel invoice payment-receipt" id="payment-receipt">
        <div class="invoice-head"><div class="invoice-brand">${t("paymentReceipt")}<small>${t("demoOnly")}</small></div><div class="invoice-number"><strong>${t("paymentReceipt")}</strong><span>${t("billNumber")}: ${esc(bill.bill_number)}</span></div></div>
        <div class="invoice-parties"><div><h3>${t("consumerInformation")}</h3><p><strong>${esc(consumer)}</strong></p><p>${t("accountId")}: ${esc(state.account.account_id)}</p></div><div><h3>${t("paymentDate")}</h3><p>${date(receipt.confirmed_at || receipt.created_at)}</p><p>${t("paymentStatus")}: ${statusLabel(receipt.status)}</p></div></div>
        <div class="table-wrap"><table><tbody><tr><td>${t("paymentReference")}</td><td>${esc(receipt.payment_reference)}</td></tr><tr><td>${t("demoTransactionId")}</td><td>${esc(receipt.transaction_id || "—")}</td></tr></tbody></table></div>
        <div class="invoice-total"><span>${t("amountPaid")}</span><strong>${money(receipt.amount)}</strong></div>
      </article>` : ""}`;
  }

  function renderConsumption() {
    return `${heading(t("consumptionTitle"), t("consumptionPageSubtitle"))}${state.account.sample_data ? sampleNotice() : ""}${renderChartPanel()}
      <section class="panel"><div class="panel-title-row"><div><h2>${t("consumptionSummary")}</h2><p>${t("kwh")}</p></div></div>${billTable()}</section>`;
  }

  function renderPayment() {
    const unpaid = state.bills.filter((bill) => bill.payment_status !== "PAID");
    const payment = state.pendingPayment;
    const bill = (payment && state.bills.find((item) => item.id === payment.bill_id))
      || unpaid.find((item) => item.id === state.selectedBill)
      || unpaid[0]
      || null;
    const processing = payment && payment.status === "PROCESSING";
    const paid = payment && payment.status === "SUCCESS";
    const remaining = Math.max(0, Number(payment && payment.remaining_seconds) || 0);
    const progress = Math.min(1, Math.max(0, 1 - remaining / 30));
    const qr = payment && payment.qr_code_data_uri
      ? `<img alt="${t("demoQrLabel")}" src="${payment.qr_code_data_uri}">`
      : `<div class="demo-qr" role="img" aria-label="${t("demoQrGraphic")}"><span>DEMO<br>ONLY</span></div>`;
    return `${heading(t("paymentTitle"), t("paymentSubtitle"))}${state.account.sample_data ? sampleNotice() : ""}
      ${!bill ? `<section class="panel empty-state">${t("noUnpaidBill")}</section>` : `<div class="payment-summary">
        <section class="panel"><div class="panel-title-row"><div><h2>${t("confirmDemo")}</h2><p>${t("demoOnly")}</p></div><span class="stat-icon">${icon("wallet")}</span></div>
          <div class="amount-block"><span class="label">${t("totalPayable")}</span><strong>${money(payment ? payment.amount : bill.total_amount)}</strong><small>${t("billNumber")}: ${esc(bill.bill_number)}</small></div>
          <dl class="detail-list payment-details">
            <div class="detail-row"><dt>${t("consumerName")}</dt><dd>${esc(state.account.consumer_name || state.user.full_name)}</dd></div>
            <div class="detail-row"><dt>${t("accountId")}</dt><dd>${esc(state.account.account_id)}</dd></div>
            <div class="detail-row"><dt>${t("billNumber")}</dt><dd>${esc(bill.bill_number)}</dd></div>
            <div class="detail-row"><dt>${t("paymentStatus")}</dt><dd>${statusLabel(payment ? payment.status : "PENDING")}</dd></div>
          </dl>
          ${!payment || payment.status === "PENDING" ? `<div class="field"><label for="payment-bill">${t("selectBill")}</label><select class="select-control" id="payment-bill">${unpaid.map((item) => `<option value="${esc(item.id)}" ${bill.id === item.id ? "selected" : ""}>${esc(item.bill_number)} · ${money(item.total_amount)}</option>`).join("")}</select></div>` : ""}
        </section>
        <section class="panel qr-panel">${paid ? `<div class="payment-success-icon" aria-hidden="true">✓</div>` : qr}<strong>${t("demoQrLabel")}</strong><small>${t("sandboxNotice")}</small>
          ${!payment || payment.status === "PENDING" ? `<button class="button button-primary" style="margin-top:13px" data-action="create-payment" data-bill="${esc(bill.id)}">${t("createQr")}</button>` : ""}
          ${payment && payment.status === "PENDING" ? `<button class="button button-primary" style="margin-top:9px" data-action="confirm-payment" data-reference="${esc(payment.payment_reference)}">${t("scannedPaid")}</button>` : ""}
          ${payment ? statusLabel(payment.status) : ""}
          <small>${payment ? `${t("paymentReference")}: ${esc(payment.payment_reference)}` : t("createQrHelp")}</small>
          ${paid ? `<button class="button" data-action="download-invoice" data-reference="${esc(payment.payment_reference)}">${t("downloadInvoice")}</button>` : ""}
        </section>
      </div>
      ${processing ? `<section class="panel processing-panel" aria-live="polite">
        <span class="processing-spinner" aria-hidden="true"></span><strong>${t("paymentPending")}</strong>
        <p><span id="payment-countdown">${Math.max(0, Number(payment.remaining_seconds) || 0)}</span> ${t("secondsRemaining")}</p>
        <div class="processing-track"><span id="payment-progress" style="transform:scaleX(${progress})"></span></div>
        <small>${t("sandboxNotice")}</small>
      </section>` : ""}
      ${paid ? `<section class="payment-success-banner" role="status"><span>✓</span><div><strong>${t("paymentSuccess")}</strong><small>${esc(payment.transaction_id || "")}</small></div></section>` : ""}
      <div class="two-column" style="margin-top:15px">
        <section class="panel"><div class="panel-title-row"><div><h2>${t("paymentInstructions")}</h2></div></div><dl class="detail-list"><div class="detail-row"><dt>01</dt><dd>${t("instructionOne")}</dd></div><div class="detail-row"><dt>02</dt><dd>${t("instructionTwo")}</dd></div><div class="detail-row"><dt>03</dt><dd>${t("instructionThree")}</dd></div></dl></section>
        <section class="confirm-panel"><h2 style="margin:0 0 6px;font-size:12px">${t("confirmDemo")}</h2><p>${t("confirmHelp")}</p></section>
      </div>`}`;
  }

  function renderHistory(isBills) {
    const title = isBills ? t("billHistoryTitle") : t("historyTitle");
    const subtitle = isBills ? t("billHistorySubtitle") : t("historySubtitle");
    const table = isBills ? billTable() : paymentTable();
    return `${heading(title, subtitle)}${state.account.sample_data ? sampleNotice() : ""}
      <section class="panel table-panel"><div class="table-head"><h2>${title}</h2><div class="table-tools">
        ${isBills ? `<select class="select-control" id="bill-filter" aria-label="${t("allStatuses")}"><option value="all">${t("allStatuses")}</option><option value="unpaid" ${state.billFilter === "unpaid" ? "selected" : ""}>${t("unpaid")}</option><option value="paid" ${state.billFilter === "paid" ? "selected" : ""}>${t("paid")}</option></select>` : ""}
        <input class="input-control" id="table-search" type="search" value="${esc(state.search)}" placeholder="${t("searchPlaceholder")}">
      </div></div>${table}</section>`;
  }

  function renderTickets() {
    return `${heading(t("supportTitle"), t("supportSubtitle"))}${state.account.sample_data ? sampleNotice() : ""}
      <div class="two-column"><section class="panel"><div class="panel-title-row"><div><h2>${t("createTicket")}</h2></div></div>
        <form id="ticket-form"><div class="form-grid"><div class="field full"><label for="ticket-subject">${t("subject")}</label><input id="ticket-subject" name="subject" required maxlength="120"></div>
          <div class="field full"><label for="ticket-category">${t("category")}</label><select id="ticket-category" name="category" required><option value="">${t("selectCategory")}</option><option>${t("billingHelp")}</option><option>${t("meterIssue")}</option><option>${t("paymentIssue")}</option><option>${t("connectionIssue")}</option><option>${t("other")}</option></select></div>
          <div class="field full"><label for="ticket-description">${t("description")}</label><textarea id="ticket-description" name="description" required maxlength="1000"></textarea></div></div><div class="form-actions"><button class="button button-primary" type="submit">${t("sendTicket")}</button></div><p class="field-hint">${t("reportSent")}</p>
        </form></section><section class="panel"><div class="panel-title-row"><div><h2>${t("myTickets")}</h2></div></div>${state.tickets.length ? `<div class="table-wrap"><table><thead><tr><th>${t("subject")}</th><th>${t("category")}</th><th>${t("paymentStatus")}</th></tr></thead><tbody>${state.tickets.map((ticket) => `<tr><td><strong>${esc(ticket.subject)}</strong></td><td>${esc(ticket.category)}</td><td>${statusLabel(ticket.status)}</td></tr>`).join("")}</tbody></table></div>` : `<div class="empty-state">${t("noData")}</div>`}</section></div>`;
  }

  function renderReport() {
    return `${heading(t("reportTitle"), t("reportSubtitle"))}${state.account.sample_data ? sampleNotice() : ""}
      <section class="panel" style="max-width:760px"><form id="report-form"><div class="form-grid"><div class="field full"><label for="issue-type">${t("issueType")}</label><select id="issue-type" name="type"><option>${t("billingHelp")}</option><option>${t("meterIssue")}</option><option>${t("paymentIssue")}</option><option>${t("other")}</option></select></div><div class="field full"><label for="issue-description">${t("issueDescription")}</label><textarea id="issue-description" name="description" required maxlength="1000"></textarea></div></div><div class="form-actions"><button class="button button-primary">${t("submitReport")}</button></div></form></section>`;
  }

  function renderProfile() {
    const user = state.user;
    return `${heading(t("profileTitle"), t("profileSubtitle"), state.token ? `<button class="button button-danger" data-action="logout">${t("signOut")}</button>` : `<button class="button button-primary" data-action="open-auth">${t("signIn")}</button>`)}
      <section class="panel" style="max-width:800px"><div class="profile-card"><span class="avatar">${initials(user.full_name)}</span><div><h2>${esc(user.full_name)}</h2><p>${esc(user.email || "")}</p></div></div><form id="profile-form" style="margin-top:17px"><h2 style="font-size:12px">${t("personalDetails")}</h2><div class="form-grid"><div class="field"><label for="profile-name">${t("fullName")}</label><input id="profile-name" name="full_name" value="${esc(user.full_name)}" required maxlength="120"></div><div class="field"><label for="profile-email">${t("email")}</label><input id="profile-email" name="email" type="email" value="${esc(user.email || "")}" required></div><div class="field"><label for="profile-mobile">${t("mobile")} <span>${t("optional")}</span></label><input id="profile-mobile" name="mobile_number" value="${esc(user.mobile_number || "")}" inputmode="numeric" pattern="[0-9]{10}"></div><div class="field"><label>${t("accountId")}</label><input value="${esc(state.account.account_id)}" readonly></div></div><div class="form-actions"><button class="button button-primary">${t("saveProfile")}</button></div><p class="field-hint">${t("profileLocalOnly")}</p></form></section>`;
  }

  function renderSettings() {
    return `${heading(t("settingsTitle"), t("settingsSubtitle"))}<section class="panel" style="max-width:760px"><form id="settings-form"><div class="form-grid"><div class="field"><label for="settings-language">${t("language")}</label><select id="settings-language" name="language"><option value="en" ${state.lang === "en" ? "selected" : ""}>English</option><option value="kn" ${state.lang === "kn" ? "selected" : ""}>ಕನ್ನಡ</option></select></div><div class="field"><label for="settings-notifications">${t("notificationsSetting")}</label><select id="settings-notifications" name="notifications"><option value="on">${t("active")}</option><option value="off">${t("off")}</option></select><span class="field-hint">${t("notificationsHelp")}</span></div></div><div class="form-actions"><button class="button button-primary">${t("saveSettings")}</button></div></form></section>`;
  }

  function renderAuthScreen() {
    const registering = state.authMode === "register";
    const registrationVerification = registering && !!state.registrationChallengeId;
    const loginOtp = !registering && state.authLoginMethod === "otp";
    const loginVerification = loginOtp && !!state.loginChallengeId;
    const verifyingCode = registrationVerification || loginVerification;
    const title = verifyingCode
      ? t("authOtpTitle")
      : registering ? t("authRegisterTitle") : t("authFormTitle");
    const subtitle = verifyingCode
      ? `${t("authOtpSubtitle")} ${esc(state.authPendingEmail)}. ${t("otpExpiry")}`
      : registering ? t("registerSubtitle")
        : loginOtp ? t("otpLoginSubtitle") : t("authFormSubtitle");
    const passwordField = (id, name, label, autocomplete) => `
      <div class="field auth-field">
        <label for="${id}">${label}</label>
        <div class="auth-input-wrap auth-password-wrap">
          <svg class="auth-input-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3M12 14v3"/></svg>
          <input id="${id}" name="${name}" type="password" minlength="8" required autocomplete="${autocomplete}">
          <button class="auth-password-toggle" type="button" data-action="toggle-password" data-target="${id}" data-visible="false" aria-controls="${id}" aria-label="${t("showPassword")}"><svg class="eye-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg><svg class="eye-off-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m3 3 18 18M10.6 10.6a2 2 0 0 0 2.8 2.8"/><path d="M9.9 5.2A10.7 10.7 0 0 1 12 5c6.5 0 10 7 10 7a14.8 14.8 0 0 1-3.1 3.8M6.2 6.2C3.5 8 2 12 2 12s3.5 7 10 7a10.7 10.7 0 0 0 3-.4"/></svg></button>
        </div>
      </div>`;
    const emailField = () => `<div class="field auth-field"><label for="auth-email">${t("email")}</label><div class="auth-input-wrap"><svg class="auth-input-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></svg><input id="auth-email" name="email" type="email" required autocomplete="email" placeholder="name@example.com"></div></div>`;
    const otpField = () => `<div class="field auth-field"><label for="auth-code">${t("otp")}</label><input id="auth-code" name="code" type="text" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required autocomplete="one-time-code" placeholder="${t("otpPlaceholder")}"></div>`;
    document.getElementById("content").innerHTML = `<section class="auth-page">
      <div class="auth-brand-panel">
        <a class="brand auth-brand" href="#" aria-label="eBill">
          <span class="brand-mark" aria-hidden="true"><span></span><span></span><span></span></span>
          <span><strong>eBill</strong><small>${t("madeFor")}</small></span>
        </a>
        <svg class="auth-grid-art" viewBox="0 0 640 520" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <defs><filter id="grid-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
          <g class="grid-wire" fill="none" stroke="#8be7b2" stroke-linecap="round" stroke-linejoin="round" opacity=".19">
            <path d="M170 125 410 190 640 104M90 204l320-14 230 82M130 302l280-112 230 62M220 390l190-200 230 150"/>
            <path d="m354 464 56-274 62 274m-92-188h60m-72 57h84m-96 57h108m-120 58h132m-144 58h156"/>
            <path d="m380 246 58 154m-34-154-74 154m48-112 76 90m-101 0 74-90m-87 46h101m-115 53h129"/>
          </g>
          <g class="grid-flow" fill="none" stroke="#65e69b" stroke-width="2" filter="url(#grid-glow)" opacity=".55">
            <path d="M410 190 520 156 640 104M410 190 520 272 640 282M410 190 520 340 640 340"/>
            <path d="M354 464 410 190 472 464"/>
          </g>
          <g class="grid-node" fill="#9af3bd" filter="url(#grid-glow)">
            <circle cx="410" cy="190" r="4"/><circle cx="520" cy="156" r="3"/><circle cx="520" cy="272" r="3"/><circle cx="520" cy="340" r="3"/><circle cx="410" cy="302" r="3"/>
          </g>
          <path d="M0 465q135-45 270 0t250 0 120-10v65H0z" fill="#9af3bd" opacity=".09"/>
        </svg>
        <div class="auth-brand-copy">
          <span class="auth-kicker">${t("authBrandKicker")}</span>
          <h1>${t("authHeadline")}</h1>
          <p>${t("authBody")}</p>
        </div>
        <p class="auth-brand-note">${t("authDemoNote")}</p>
      </div>
      <div class="auth-form-panel">
        <label class="auth-language" for="auth-language-select"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/></svg><select id="auth-language-select"><option value="en" ${state.lang === "en" ? "selected" : ""}>English</option><option value="kn" ${state.lang === "kn" ? "selected" : ""}>ಕನ್ನಡ</option></select></label>
        <div class="auth-card">
          <div class="auth-form-wrap">
          <div class="auth-form-heading"><h2>${title}</h2><p>${subtitle}</p></div>
          <div class="auth-tabs" role="tablist"><button role="tab" aria-selected="${!registering}" class="${!registering ? "active" : ""}" data-action="auth-mode" data-mode="login">${t("login")}</button><button role="tab" aria-selected="${registering}" class="${registering ? "active" : ""}" data-action="auth-mode" data-mode="register">${t("register")}</button></div>
          ${!registering ? `<div class="auth-login-method"><button type="button" class="${!loginOtp ? "active" : ""}" data-action="auth-login-method" data-method="password">${t("usePassword")}</button><button type="button" class="${loginOtp ? "active" : ""}" data-action="auth-login-method" data-method="otp">${t("useOtp")}</button></div>` : ""}
          <form id="auth-form" data-mode="${registering ? "register" : "login"}" data-step="${registrationVerification ? "register-verify" : registering ? "register-details" : loginVerification ? "login-verify" : loginOtp ? "login-otp-start" : "login-password"}" class="${registering && !registrationVerification ? "auth-register-form" : ""}">
            ${registrationVerification || loginVerification ? `
              ${otpField()}
              <div class="auth-otp-actions"><button class="auth-text-button" type="button" data-action="resend-auth-otp" data-purpose="${registering ? "register" : "login"}">${t("resendCode")}</button><button class="auth-text-button" type="button" data-action="restart-auth-step">${t("changeEmail")}</button></div>
              ${loginVerification ? `<label class="auth-remember"><input name="remember_me" type="checkbox"><span>${t("rememberMe")}</span></label>` : ""}
              <button class="button button-primary auth-submit" type="submit">${registering ? t("verifyCreate") : t("verifySignIn")}</button>
            ` : registering ? `
              <div class="field auth-field auth-field-full"><label for="auth-full-name">${t("fullName")}</label><input id="auth-full-name" name="full_name" required maxlength="120" autocomplete="name"></div>
              ${emailField()}
              <div class="field auth-field auth-field-full"><label for="auth-account-id">${t("accountIdField")} <span>${t("optional")}</span></label><input id="auth-account-id" name="account_id" inputmode="numeric" pattern="[0-9]{10}" maxlength="10" autocomplete="off"><small class="auth-generated-note">${t("generatedIdsNotice")}</small></div>
              ${passwordField("auth-password", "password", t("password"), "new-password")}
              ${passwordField("auth-confirm-password", "confirm_password", t("confirmPassword"), "new-password")}
              <button class="button button-primary auth-submit" type="submit">${t("sendCode")}</button>
            ` : loginOtp ? `
              ${emailField()}
              <button class="button button-primary auth-submit" type="submit">${t("sendCode")}</button>
            ` : `
              ${emailField()}
              ${passwordField("auth-password", "password", t("password"), "current-password")}
              <div class="auth-login-options"><label class="auth-remember"><input name="remember_me" type="checkbox"><span>${t("rememberMe")}</span></label><button class="auth-text-button" type="button" data-action="auth-info" data-topic="forgotPassword">${t("forgotPassword")}</button></div>
              <button class="button button-primary auth-submit" type="submit">${t("login")}</button>
            `}
          </form>
          <p class="auth-secure-note"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z"/><path d="m9 12 2 2 4-4"/></svg>${t("authFooter")}</p>
          </div>
        </div>
        <footer class="auth-footer"><span>${t("footerText")}</span><span>© 2025 eBill</span></footer>
      </div>
    </section>`;
  }

  function renderPage() {
    if (!state.token) {
      document.body.classList.add("auth-required");
      document.getElementById("modal-root").innerHTML = "";
      renderAuthScreen();
      return;
    }
    document.body.classList.remove("auth-required");
    renderShell();
    const content = document.getElementById("content");
    const renderers = {
      overview: renderDashboard, account: renderAccount, "current-bill": renderInvoice,
      consumption: renderConsumption, payment: renderPayment, "payment-history": () => renderHistory(false),
      "bill-history": () => renderHistory(true), support: renderTickets, report: renderReport,
      profile: renderProfile, settings: renderSettings
    };
    content.innerHTML = (renderers[state.page] || renderDashboard)();
    drawCharts();
  }

  function chartData() {
    const limit = state.chartRange === "week" ? 7 : state.chartRange === "month" ? 4 : 12;
    const bills = [...state.bills].sort((a, b) => new Date(a.created_at) - new Date(b.created_at)).slice(-limit);
    return {
      labels: bills.map((bill) => bill.bill_number),
      current: bills.map((bill) => Number(bill.units_consumed) || 0)
    };
  }

  function drawCharts() {
    const monthly = document.getElementById("monthly-chart");
    if (!monthly) return;
    if (window.ebillCharts) window.ebillCharts.forEach((chart) => chart.destroy());
    const data = chartData();
    const common = {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { backgroundColor: "#183e2f", padding: 9 } },
      scales: {
        x: { grid: { display: false }, ticks: { color: "#89958e", font: { size: 9 } }, border: { display: false } },
        y: { beginAtZero: true, grid: { color: "#edf1ee" }, ticks: { color: "#89958e", font: { size: 9 }, maxTicksLimit: 5 }, border: { display: false } }
      }
    };
    if (window.Chart) {
      window.ebillCharts = [
        new Chart(monthly, { type: "bar", data: { labels: data.labels, datasets: [
          { label: t("unitsConsumed"), data: data.current, backgroundColor: "#287656", borderRadius: 2, maxBarThickness: 28 }
        ] }, options: { ...common, scales: { ...common.scales, y: { ...common.scales.y, title: { display: true, text: "kWh", color: "#89958e", font: { size: 9 } } } } } })
      ];
    } else {
      drawFallback(monthly, data.labels, [data.current]);
    }
  }

  function drawFallback(canvas, labels, series) {
    const context = canvas.getContext("2d");
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const ratio = window.devicePixelRatio || 1;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    context.scale(ratio, ratio);
    context.clearRect(0, 0, width, height);
    const max = Math.max(...series.flat(), 1) * 1.15;
    const plotHeight = height - 24;
    labels.forEach((label, index) => {
      const slot = width / labels.length;
      series.forEach((values, seriesIndex) => {
        const groupWidth = Math.min(20, slot * .6) / series.length;
        const barHeight = (values[index] / max) * plotHeight;
        context.fillStyle = seriesIndex ? "#c5d5cb" : "#287656";
        context.fillRect(index * slot + slot / 2 - (groupWidth * series.length) / 2 + seriesIndex * groupWidth, plotHeight - barHeight, groupWidth - 2, barHeight);
      });
      context.fillStyle = "#89958e";
      context.font = "9px Segoe UI";
      context.textAlign = "center";
      context.fillText(label, index * slot + slot / 2, height - 4);
    });
  }

  function setLanguage(language) {
    state.lang = language === "kn" ? "kn" : "en";
    localStorage.setItem("ebill-lang", state.lang);
    renderPage();
  }

  function openAuth(mode = "login") {
    if (!state.token) {
      state.authMode = mode;
      state.authLoginMethod = "password";
      state.registrationChallengeId = "";
      state.loginChallengeId = "";
      state.authPendingEmail = "";
      renderPage();
      return;
    }
    const modalRoot = document.getElementById("modal-root");
    modalRoot.innerHTML = `<div class="modal-backdrop" data-action="backdrop-close"><section class="modal" role="dialog" aria-modal="true" aria-labelledby="auth-title"><div class="modal-head"><div><h2 id="auth-title">${t("signInTitle")}</h2><p>${t("signInDescription")}</p></div><button class="icon-button" data-action="close-modal" aria-label="${t("close")}">×</button></div><div class="modal-tabs"><button class="${mode === "login" ? "active" : ""}" data-action="auth-mode" data-mode="login">${t("login")}</button><button class="${mode === "register" ? "active" : ""}" data-action="auth-mode" data-mode="register">${t("register")}</button></div><form id="auth-form" data-mode="${mode}">${mode === "register" ? `<div class="field" style="margin-bottom:11px"><label>${t("fullName")}</label><input name="full_name" required maxlength="120"></div><p class="field-hint" style="margin-bottom:11px">${t("generatedIdsNotice")}</p>` : ""}<div class="field" style="margin-bottom:11px"><label>${t("email")}</label><input name="email" type="email" required></div><div class="field" style="margin-bottom:15px"><label>${t("password")}</label><input name="password" type="password" minlength="8" required></div><button class="button button-primary" style="width:100%" type="submit">${mode === "login" ? t("login") : t("register")}</button></form></section></div>`;
  }

  async function syncAccount() {
    if (!state.token) return;
    try {
      const [profile, account, bills, history] = await Promise.all([
        api("/profile"), api("/account"), api("/bills"), api("/payment/history")
      ]);
      state.user = { full_name: profile.full_name, email: profile.email, mobile_number: profile.mobile_number };
      state.account = account;
      state.account.sample_data = !!account.sample_data;
      state.account.has_pending_reading = !!account.has_pending_reading;
      state.bills = (bills.bills || []).map((bill) => ({
        ...bill,
        id: bill.id || bill.bill_id
      }));
      state.payments = (history.payments || []).map((payment) => ({
        ...payment, method: "Demo Payment Simulation"
      }));
      if (!state.bills.some((bill) => bill.id === state.selectedBill)) state.selectedBill = state.bills[0] && state.bills[0].id;
      localStorage.setItem("ebill-user", JSON.stringify(state.user));
      const activePayment = state.payments.find((payment) =>
        ["PENDING", "PROCESSING"].includes(payment.status)
        && String(payment.payment_reference || "").startsWith("DEMO-")
      );
      if (activePayment && !state.pendingPayment) {
        state.selectedBill = activePayment.bill_id;
        state.page = "payment";
        state.pendingPayment = await api("/payment/create", {
          method: "POST",
          body: JSON.stringify({ bill_id: activePayment.bill_id })
        });
      }
      renderPage();
      if (state.pendingPayment && state.pendingPayment.status === "PROCESSING") {
        startDemoPaymentPolling();
      }
    } catch (error) {
      if (error.status === 401) {
        stopDemoPaymentPolling();
        state.token = "";
        sessionStorage.removeItem("ebill-token");
        localStorage.removeItem("ebill-remembered-token");
        state.user = { full_name: "", email: "", mobile_number: "" };
        state.account = {
          account_id: "", consumer_name: "", meter_number: "", connection_type: "",
          previous_reading: null, previous_dues: null, has_pending_reading: false, sample_data: false
        };
        state.bills = [];
        state.payments = [];
        state.pendingPayment = null;
        state.selectedBill = "";
        renderPage();
      }
      toast(`${t("apiUnavailable")} ${error.message}`, true);
    }
  }

  async function createPayment(billId) {
    const bill = state.bills.find((item) => item.id === billId);
    if (!bill) return toast(t("noUnpaidBill"), true);
    if (!state.token) return toast(t("signInBeforeReading"), true);
    state.selectedBill = billId;
    try {
      state.pendingPayment = await api("/payment/create", {
        method: "POST",
        body: JSON.stringify({ bill_id: billId })
      });
      renderPage();
      if (state.pendingPayment.status === "PROCESSING") startDemoPaymentPolling();
      toast(t("demoPaymentCreated"));
    } catch (error) {
      toast(error.message, true);
    }
  }

  function stopDemoPaymentPolling() {
    if (paymentPollTimer) window.clearInterval(paymentPollTimer);
    paymentPollTimer = null;
  }

  async function pollDemoPayment() {
    const payment = state.pendingPayment;
    if (!payment || payment.status !== "PROCESSING" || !state.token || paymentPollInFlight) return;
    paymentPollInFlight = true;
    const activeToken = state.token;
    const paymentReference = payment.payment_reference;
    try {
      const result = await api(`/payment/status/${encodeURIComponent(paymentReference)}`, {
        method: "POST",
        body: "{}"
      });
      if (state.token !== activeToken || !state.pendingPayment
        || state.pendingPayment.payment_reference !== paymentReference) return;
      state.pendingPayment = { ...payment, ...result };
      const countdown = document.getElementById("payment-countdown");
      if (countdown) countdown.textContent = String(result.remaining_seconds);
      const progress = document.getElementById("payment-progress");
      if (progress) progress.style.transform = `scaleX(${Math.min(1, Math.max(0, 1 - result.remaining_seconds / 30))})`;
      if (result.status === "SUCCESS") {
        stopDemoPaymentPolling();
        state.selectedBill = result.bill_id;
        state.page = "current-bill";
        await syncAccount();
        toast(t("paymentSuccess"));
      } else if (result.status === "PROCESSING") {
        const status = document.querySelector(".payment-details .status");
        if (status) {
          status.className = "status status-processing";
          status.textContent = t("processing");
        }
      }
    } catch (error) {
      if (!paymentPollErrorShown) {
        toast(error.message, true);
        paymentPollErrorShown = true;
      }
    } finally {
      paymentPollInFlight = false;
    }
  }

  function startDemoPaymentPolling() {
    stopDemoPaymentPolling();
    if (!state.pendingPayment || state.pendingPayment.status !== "PROCESSING") return;
    paymentPollErrorShown = false;
    paymentPollTimer = window.setInterval(pollDemoPayment, 1000);
    pollDemoPayment();
  }

  async function confirmPayment() {
    const payment = state.pendingPayment;
    if (!payment || payment.status !== "PENDING") return;
    try {
      const result = await api("/payment/confirm", {
        method: "POST",
        body: JSON.stringify({ payment_reference: payment.payment_reference })
      });
      state.pendingPayment = { ...payment, ...result };
      if (result.status === "SUCCESS") {
        state.selectedBill = result.bill_id || payment.bill_id;
        state.page = "current-bill";
        await syncAccount();
        return toast(t("paymentSuccess"));
      }
      renderPage();
      startDemoPaymentPolling();
      toast(t("paymentPending"));
    } catch (error) {
      toast(error.message, true);
    }
  }

  async function downloadInvoice(paymentReference) {
    try {
      const response = await fetch(
        `${API_BASE}/api/payment/receipt/${encodeURIComponent(paymentReference)}`,
        { headers: { Authorization: `Bearer ${state.token}` } }
      );
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || `Request failed (${response.status})`);
      }
      const blob = await response.blob();
      if (blob.type !== "application/pdf") throw new Error("The receipt response is not a PDF");
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `eBill-${paymentReference}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast(t("invoiceDownloadStarted"));
    } catch (error) {
      toast(error.message, true);
    }
  }

  async function submitReading(form) {
    const units = Number(new FormData(form).get("units_consumed"));
    if (!Number.isInteger(units) || units < 1 || units > 1000) {
      return toast(t("unitsRangeHelp"), true);
    }
    const previousReading = state.account.previous_reading == null
      ? 0
      : Number(state.account.previous_reading);
    const reading = previousReading + units;
    if (readingSubmitting) return;

    readingSubmitting = true;
    const submitButton = form.querySelector('button[type="submit"]');
    if (submitButton) submitButton.disabled = true;
    try {
      if (!state.token) throw new Error(t("signInBeforeReading"));
      let requestId = form.dataset.requestId;
      if (!requestId && window.crypto && typeof window.crypto.randomUUID === "function") {
        requestId = window.crypto.randomUUID();
        form.dataset.requestId = requestId;
      }
      const payload = { current_reading: reading };
      if (requestId) payload.request_id = requestId;
      const savedReading = await api("/readings", { method: "POST", body: JSON.stringify(payload) });
      if (
        !savedReading ||
        savedReading.persisted !== true ||
        !savedReading.reading_id ||
        String(savedReading.account_id) !== String(state.account.account_id)
      ) {
        throw new Error(t("readingNotConfirmed"));
      }
      state.readings.unshift(savedReading);
      state.account.previous_reading = savedReading.current_reading;
      state.account.has_pending_reading = true;
      renderPage();
      toast(t("readingSaved"));
    } catch (error) {
      toast(error.message, true);
    } finally {
      readingSubmitting = false;
      if (submitButton && submitButton.isConnected) submitButton.disabled = false;
    }
  }

  async function generateBill() {
    try {
      if (state.token) {
        const knownBillIds = new Set(state.bills.map((bill) => String(bill.id || bill.bill_id || "")));
        const response = await api("/generate-bill", { method: "POST", body: "{}" });
        const payload = response && typeof response === "object" ? response : {};
        let generated = payload.bill
          || (payload.data && typeof payload.data === "object" ? payload.data.bill || payload.data : null)
          || payload;
        let billId = generated && (generated.id || generated.bill_id || generated.billId);
        if (!billId) {
          const result = await api("/bills");
          const listedBills = result && Array.isArray(result.bills) ? result.bills : [];
          const latestBill = listedBills.find((item) =>
            !knownBillIds.has(String(item.id || item.bill_id || ""))
          );
          if (latestBill) {
            generated = latestBill;
            billId = generated.id || generated.bill_id || generated.billId;
          }
        }
        if (!generated || typeof generated !== "object" || Array.isArray(generated) || !billId) {
          throw new Error("No new bill was returned. Submit a meter reading, then try generating the bill again.");
        }
        const submittedReading = state.readings[0];
        const bill = {
          ...generated,
          id: String(billId),
          previous_reading: generated.previous_reading == null && submittedReading
            ? submittedReading.previous_reading
            : generated.previous_reading,
          current_reading: generated.current_reading == null && submittedReading
            ? submittedReading.current_reading
            : generated.current_reading
        };
        if (!bill.due_date && bill.created_at) {
          const dueDate = new Date(bill.created_at);
          dueDate.setDate(dueDate.getDate() + 14);
          bill.due_date = dueDate.toISOString().slice(0, 10);
        }
        state.bills.unshift(bill);
        state.selectedBill = bill.id;
        state.account.has_pending_reading = false;
        state.readings.shift();
        state.page = "current-bill";
        renderPage();
        toast(t("generateBill"));
      } else {
        const reading = state.readings[0];
        if (!reading) {
          toast(t("noCurrentBillHelp"), true);
          state.page = "account";
          renderPage();
          return;
        }
        const units = Number(reading.units_consumed);
        const energy = Math.min(units, 100) * 3.5
          + Math.min(Math.max(units - 100, 0), 100) * 5
          + Math.max(units - 200, 0) * 7;
        const fixed = 50;
        const additional = 10;
        const taxes = (energy + fixed + additional) * 0.05;
        const total = energy + fixed + additional + taxes + Number(state.account.previous_dues || 0);
        const now = new Date();
        const dueDate = new Date(now);
        dueDate.setDate(dueDate.getDate() + 14);
        const bill = {
          id: `DEMO-BILL-${now.getTime()}`,
          bill_number: `EB-DEMO-${now.getTime().toString().slice(-8)}`,
          account_id: state.account.account_id,
          period: now.toLocaleDateString(state.lang === "kn" ? "kn-IN" : "en-IN", { month: "short", year: "numeric" }),
          units_consumed: units,
          energy_charges: Number(energy.toFixed(2)),
          fixed_charges: fixed,
          additional_charges: additional,
          taxes: Number(taxes.toFixed(2)),
          previous_dues: Number(state.account.previous_dues || 0),
          total_amount: Number(total.toFixed(2)),
          payment_status: "UNPAID",
          due_date: dueDate.toISOString().slice(0, 10),
          created_at: now.toISOString(),
          previous_reading: reading.previous_reading,
          current_reading: reading.current_reading
        };
        state.bills.unshift(bill);
        state.readings.shift();
        state.selectedBill = bill.id;
        state.page = "current-bill";
        renderPage();
        toast(t("generateBill"));
      }
    } catch (error) {
      toast(error.message, true);
    }
  }

  async function completeSignIn(result, rememberMe) {
    state.token = result.access_token;
    state.page = "overview";
    if (rememberMe) {
      localStorage.setItem("ebill-remembered-token", state.token);
      sessionStorage.removeItem("ebill-token");
    } else {
      localStorage.removeItem("ebill-remembered-token");
      sessionStorage.setItem("ebill-token", state.token);
    }
    state.loginChallengeId = "";
    state.authPendingEmail = "";
    document.getElementById("modal-root").innerHTML = "";
    renderPage();
    await syncAccount();
    toast(t("signedIn"));
  }

  async function handleAuth(form) {
    const values = Object.fromEntries(new FormData(form).entries());
    const isRegister = form.dataset.mode === "register";
    const step = form.dataset.step;
    const rememberMe = form.elements.remember_me ? form.elements.remember_me.checked : false;
    if (isRegister && step === "register-details" && values.password !== values.confirm_password) {
      toast(t("passwordMismatch"), true);
      return;
    }
    delete values.confirm_password;
    delete values.remember_me;
    try {
      if (step === "register-details") {
        const challenge = await api("/register", { method: "POST", body: JSON.stringify(values) });
        state.registrationChallengeId = challenge.challenge_id;
        state.authPendingEmail = challenge.email;
        renderPage();
        toast(t("registrationCodeSent"));
        return;
      }
      if (step === "register-verify") {
        const account = await api("/register/complete", {
          method: "POST",
          body: JSON.stringify({ challenge_id: state.registrationChallengeId, code: values.code })
        });
        state.registrationChallengeId = "";
        state.authPendingEmail = "";
        state.authMode = "login";
        state.authLoginMethod = "password";
        renderPage();
        toast(`${t("registered")} ${t("accountIdField")}: ${account.account_id} · ${t("meterNumber")}: ${account.meter_number}`);
        return;
      }
      if (step === "login-otp-start") {
        const challenge = await api("/login/otp/start", { method: "POST", body: JSON.stringify(values) });
        state.loginChallengeId = challenge.challenge_id;
        state.authPendingEmail = challenge.email;
        renderPage();
        toast(t("loginCodeSent"));
        return;
      }
      if (step === "login-verify") {
        const result = await api("/login/otp/verify", {
          method: "POST",
          body: JSON.stringify({ challenge_id: state.loginChallengeId, code: values.code })
        });
        await completeSignIn(result, rememberMe);
        return;
      }
      const result = await api("/login", { method: "POST", body: JSON.stringify(values) });
      await completeSignIn(result, rememberMe);
    } catch (error) {
      toast(error.message, true);
    }
  }

  function goTo(page) {
    state.page = page || "overview";
    document.getElementById("sidebar").classList.remove("open");
    document.getElementById("sidebar-scrim").classList.remove("visible");
    renderPage();
    document.getElementById("content").focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  document.addEventListener("click", async (event) => {
    const button = event.target.closest("[data-action]");
    if (!button) return;
    const action = button.dataset.action;
    if (action === "navigate") { event.preventDefault(); goTo(button.dataset.page); }
    if (action === "toggle-sidebar") {
      document.getElementById("sidebar").classList.toggle("open");
      document.getElementById("sidebar-scrim").classList.toggle("visible");
    }
    if (action === "close-sidebar") {
      document.getElementById("sidebar").classList.remove("open");
      document.getElementById("sidebar-scrim").classList.remove("visible");
    }
    if (action === "range") {
      state.range = button.dataset.range;
      state.chartRange = ["today", "yesterday", "thisWeek"].includes(state.range)
        ? "week"
        : ["thisMonth", "lastMonth"].includes(state.range) ? "month" : "year";
      renderPage();
    }
    if (action === "chart-range") { state.chartRange = button.dataset.range; renderPage(); }
    if (action === "view-bill") { state.selectedBill = button.dataset.bill; goTo("current-bill"); }
    if (action === "pay-bill") {
      if (state.pendingPayment && state.pendingPayment.status === "PROCESSING"
        && state.pendingPayment.bill_id !== button.dataset.bill) {
        return toast(t("paymentAlreadyProcessing"), true);
      }
      if (!state.pendingPayment || state.pendingPayment.bill_id !== button.dataset.bill) state.pendingPayment = null;
      state.selectedBill = button.dataset.bill;
      goTo("payment");
    }
    if (action === "create-payment") await createPayment(button.dataset.bill);
    if (action === "confirm-payment") await confirmPayment();
    if (action === "download-invoice") await downloadInvoice(button.dataset.reference);
    if (action === "generate-bill") await generateBill();
    if (action === "print") window.print();
    if (action === "open-auth") {
      if (state.token) goTo("profile");
      else openAuth();
    }
    if (action === "payment-detail") {
      const payment = state.payments.find((item) =>
        item.payment_reference === button.dataset.reference || item.transaction_id === button.dataset.reference
      );
      if (!payment) {
        toast(t("noData"), true);
      } else {
        document.getElementById("modal-root").innerHTML = `<div class="modal-backdrop" data-action="backdrop-close"><section class="modal" role="dialog" aria-modal="true"><div class="modal-head"><div><h2>${t("paymentHistory")}</h2><p>${esc(payment.bill_number || "")}</p></div><button class="icon-button" data-action="close-modal" aria-label="${t("close")}">×</button></div><dl class="detail-list"><div class="detail-row"><dt>${t("transactionId")}</dt><dd>${esc(payment.transaction_id || "—")}</dd></div><div class="detail-row"><dt>${t("paymentDate")}</dt><dd>${date(payment.confirmed_at || payment.created_at)}</dd></div><div class="detail-row"><dt>${t("paymentMethod")}</dt><dd>${esc(payment.method || "Demo Payment Simulation")}</dd></div><div class="detail-row"><dt>${t("amount")}</dt><dd>${money(payment.amount)}</dd></div><div class="detail-row"><dt>${t("paymentStatus")}</dt><dd>${statusLabel(payment.status)}</dd></div></dl></section></div>`;
      }
    }
    if (action === "close-modal") document.getElementById("modal-root").innerHTML = "";
    if (action === "auth-mode") {
      state.authMode = button.dataset.mode;
      state.registrationChallengeId = "";
      state.loginChallengeId = "";
      state.authPendingEmail = "";
      state.authLoginMethod = "password";
      openAuth(button.dataset.mode);
    }
    if (action === "auth-login-method") {
      state.authLoginMethod = button.dataset.method;
      state.loginChallengeId = "";
      state.authPendingEmail = "";
      renderPage();
    }
    if (action === "restart-auth-step") {
      if (state.authMode === "register") state.registrationChallengeId = "";
      else state.loginChallengeId = "";
      state.authPendingEmail = "";
      renderPage();
    }
    if (action === "resend-auth-otp") {
      const purpose = button.dataset.purpose;
      const challengeId = purpose === "register" ? state.registrationChallengeId : state.loginChallengeId;
      const endpoint = purpose === "register" ? "/register/resend" : "/login/otp/resend";
      button.disabled = true;
      try {
        const challenge = await api(endpoint, {
          method: "POST",
          body: JSON.stringify({ challenge_id: challengeId })
        });
        if (purpose === "register") state.registrationChallengeId = challenge.challenge_id;
        else state.loginChallengeId = challenge.challenge_id;
        state.authPendingEmail = challenge.email;
        renderPage();
        toast(t("codeResent"));
      } catch (error) {
        button.disabled = false;
        toast(error.message, true);
      }
    }
    if (action === "toggle-password") {
      const input = document.getElementById(button.dataset.target);
      if (!input) return;
      const visible = input.type === "password";
      input.type = visible ? "text" : "password";
      button.dataset.visible = String(visible);
      button.setAttribute("aria-label", t(visible ? "hidePassword" : "showPassword"));
    }
    if (action === "auth-info") {
      const content = {
        forgotPassword: ["forgotPassword", "forgotPasswordInfo"],
        privacyPolicy: ["privacyPolicy", "privacyInfo"],
        termsConditions: ["termsConditions", "termsInfo"],
        contactSupport: ["contactSupport", "supportInfo"],
        helpCentre: ["helpCentre", "helpInfo"]
      }[button.dataset.topic];
      if (!content) return toast(t("noData"), true);
      document.getElementById("modal-root").innerHTML = `<div class="modal-backdrop" data-action="backdrop-close"><section class="modal auth-info-modal" role="dialog" aria-modal="true" aria-labelledby="auth-info-title"><div class="modal-head"><h2 id="auth-info-title">${t(content[0])}</h2><button class="icon-button" data-action="close-modal" aria-label="${t("close")}">×</button></div><p>${t(content[1])}</p></section></div>`;
    }
    if (action === "backdrop-close" && event.target === button) document.getElementById("modal-root").innerHTML = "";
    if (action === "logout") {
      try { if (state.token) await api("/logout", { method: "POST" }); } catch (error) { toast(error.message, true); }
      stopDemoPaymentPolling();
      state.token = "";
      sessionStorage.removeItem("ebill-token");
      localStorage.removeItem("ebill-remembered-token");
      state.user = { full_name: "", email: "", mobile_number: "" };
      state.account = {
        account_id: "", consumer_name: "", meter_number: "", connection_type: "",
        previous_reading: null, previous_dues: null, has_pending_reading: false, sample_data: false
      };
      state.bills = [];
      state.readings = [];
      state.payments = [];
      state.pendingPayment = null;
      state.selectedBill = "";
      toast(t("signedOut"));
      renderPage();
    }
    if (action === "notifications") {
      const existing = document.querySelector(".notification-popover");
      if (existing) existing.remove();
      else {
        const popover = document.createElement("aside");
        popover.className = "notification-popover";
        popover.innerHTML = `<strong>${t("notificationTitle")}</strong><p>${t("dueSoon")}</p><p>${t("notificationBody")}</p>`;
        document.body.appendChild(popover);
      }
    }
  });

  document.addEventListener("change", (event) => {
    if (event.target.id === "language-select") setLanguage(event.target.value);
    if (event.target.id === "auth-language-select") setLanguage(event.target.value);
    if (event.target.id === "bill-filter") { state.billFilter = event.target.value; renderPage(); }
    if (event.target.id === "payment-bill") { state.selectedBill = event.target.value; state.pendingPayment = null; renderPage(); }
  });

  document.addEventListener("input", (event) => {
    if (event.target.id === "global-search" || event.target.id === "table-search") {
      const value = event.target.value;
      state.search = value;
      const selection = value.length;
      renderPage();
      const replacement = document.getElementById(event.target.id);
      if (replacement) { replacement.focus(); replacement.setSelectionRange(selection, selection); }
    }
  });

  document.addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.target;
    if (form.id === "auth-form") return handleAuth(form);
    if (form.id === "reading-form") return submitReading(form);
    if (form.id === "profile-form") {
      const values = Object.fromEntries(new FormData(form).entries());
      state.user = { ...state.user, ...values };
      localStorage.setItem("ebill-user", JSON.stringify(state.user));
      renderPage();
      return toast(t("profileSaved"));
    }
    if (form.id === "ticket-form") {
      const values = Object.fromEntries(new FormData(form).entries());
      state.tickets.unshift({ ...values, status: "OPEN", created_at: new Date().toISOString() });
      localStorage.setItem("ebill-tickets", JSON.stringify(state.tickets));
      renderPage();
      return toast(t("reportSent"));
    }
    if (form.id === "report-form") {
      const reports = JSON.parse(localStorage.getItem("ebill-reports") || "[]");
      reports.unshift({ ...Object.fromEntries(new FormData(form).entries()), created_at: new Date().toISOString() });
      localStorage.setItem("ebill-reports", JSON.stringify(reports));
      renderPage();
      return toast(t("reportSent"));
    }
    if (form.id === "settings-form") {
      const language = new FormData(form).get("language");
      localStorage.setItem("ebill-notifications", new FormData(form).get("notifications"));
      setLanguage(language);
      return toast(t("settingsSaved"));
    }
  });

  document.addEventListener("keydown", (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      document.getElementById("global-search").focus();
    }
    if (event.key === "Escape") {
      document.getElementById("modal-root").innerHTML = "";
      document.querySelector(".notification-popover")?.remove();
      document.getElementById("sidebar").classList.remove("open");
      document.getElementById("sidebar-scrim").classList.remove("visible");
    }
  });

  window.addEventListener("resize", () => {
    if (document.getElementById("monthly-chart")) drawCharts();
  });

  renderPage();
  if (state.token) syncAccount();
})();
