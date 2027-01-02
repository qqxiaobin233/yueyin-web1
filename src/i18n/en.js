export default {
  common: {
    confirm: 'OK',
    cancel: 'Cancel'
  },

  userMenu: {
    profile: 'Profile',
    logout: 'Log out'
  },

  auth: {
    brandTitle: 'Talking C',
    showPassword: 'Show password',
    hidePassword: 'Hide password',
    login: {
      title: 'Login',
      subtitle: 'Log in to your account',
      email: 'Email',
      emailPlaceholder: 'Enter your email address',
      password: 'Password',
      passwordPlaceholder: 'Enter your password',
      forgot: 'Forgot your password?',
      reset: 'Send reset code',
      rememberEmail: 'Remember email',
      submit: 'Login',
      submitting: 'Logging in...',
      noAccount: "Don't have an account?",
      toRegister: 'Sign up →',
      ok: 'Logged in',
      fail: 'Login failed',
      resetNotReady: 'This feature is not available yet',
      resetDialogTitle: 'Reset password',
      resetDialogDesc: 'Enter your registered email and we will send a 6-digit code.',
      resetEmailLabel: 'Registered email',
      resetCodeLabel: 'Email code',
      resetCodePlaceholder: 'Enter the 6-digit code',
      sendCode: 'Send code',
      resendCode: 'Resend',
      resendIn: 'Resend in {seconds}s',
      newPassword: 'New password',
      newPasswordPlaceholder: '8-64 characters, letters and numbers',
      newPasswordHint: 'Use 8-64 characters with at least one letter and one number',
      confirmPassword: 'Confirm new password',
      confirmPasswordPlaceholder: 'Enter the new password again',
      confirmReset: 'Reset password',
      processing: 'Processing...',
      resetSuccess: 'Password reset. Please sign in with your new password.',
      resetRequested: 'If this email is registered, a code has been sent.',
      resetEmailRequired: 'Please enter your registered email',
      resetEmailInvalid: 'Please enter a valid email address',
      resetCodeInvalid: 'Please enter the 6-digit code',
      resetPasswordInvalid: 'Password must be 8-64 characters and include letters and numbers',
      resetPasswordMismatch: 'The new passwords do not match',
      resetFailed: 'Password reset failed, please try again later'
    },
    register: {
      title: "Let's create your account",
      hasAccount: 'Already have an account?',
      toLogin: 'Login →',
      firstName: 'First name',
      firstNamePlaceholder: 'Your first name',
      lastName: 'Last name',
      lastNamePlaceholder: 'Your last name',
      email: 'Email',
      emailPlaceholder: 'Enter your email address',
      password: 'Password',
      passwordPlaceholder: '8-64 characters, letters and numbers',
      confirm: 'Confirm password',
      confirmPlaceholder: 'Confirm password',
      agreePrefix: 'By signing up, you agree to the ',
      termsLink: 'Terms of Service',
      agreeAnd: ' and ',
      privacyLink: 'Privacy Policy',
      agreeSuffix: '.',
      submit: 'Continue',
      submitting: 'Submitting...',
      ok: 'Signed up',
      fail: 'Sign up failed',
      err: {
        firstNameRequired: 'Please enter your first name',
        lastNameRequired: 'Please enter your last name',
        emailRequired: 'Please enter your email',
        emailInvalid: 'Invalid email format',
        passwordRequired: 'Please enter a password',
        passwordLen: 'Password length must be 8-64 characters',
        passwordRule: 'Password must include at least one letter and one number',
        confirmRequired: 'Please confirm your password',
        confirmMismatch: 'Passwords do not match',
        agreeRequired: 'Please accept the Terms and Privacy Policy'
      }
    },
    legal: {
      termsTitle: 'Terms of Service',
      privacyTitle: 'Privacy Policy',
      updatedAt: 'Last updated: December 28, 2026',
      close: 'Got it',
      terms: [
        {
          heading: '1. About the Service',
          body: 'Talking C (the "Platform") is an online platform for Cantonese learning and cultural exploration in the Guangdong-Hong Kong-Macao Greater Bay Area. It provides region exploration, travel guides, popular attractions, AI chat, Cantonese pronunciation tests, learning content, AI travel inspiration plans, the shop and membership services. By registering for or using the Platform, you confirm that you have read and agreed to these Terms.'
        },
        {
          heading: '2. Account Registration and Use',
          body: 'You should register with a true and accurate email address and keep your account and password safe. You may not lend, transfer or provide your account to others. Losses caused by your failure to safeguard your account are your own responsibility. If you find your account has been misused, please contact us promptly.'
        },
        {
          heading: '3. User Conduct',
          body: 'You must comply with the laws and regulations of the People\'s Republic of China when using the Platform. You may not post illegal or infringing content, disrupt platform order, abuse interfaces, register accounts in bulk, scrape data, attack the system, or use AI services to generate illegal, false or infringing content.'
        },
        {
          heading: '4. Content and Intellectual Property',
          body: 'The interface, text, images, audio, courses, question banks and software provided by the Platform are owned by the Platform or relevant rights holders and may not be copied, distributed or used commercially without permission. AI-generated content such as AI chat and travel inspiration is for reference only and does not constitute travel, consumption or medical advice. Opening hours, reservation methods, ticket prices and transport information are subject to official channels.'
        },
        {
          heading: '5. Membership and Paid Services',
          body: 'Some features or content may require membership or payment. The specific benefits, prices and service periods are subject to the purchase page. Unless otherwise required by law or stated by the Platform, activated virtual services are non-refundable and non-transferable.'
        },
        {
          heading: '6. Service Changes, Interruption and Disclaimer',
          body: 'The Platform may suspend or interrupt some services due to system maintenance, upgrades, third-party service failures or force majeure, and will notify users reasonably in advance where possible. We strive to keep the service stable and content accurate, but we are not liable for losses caused by network failures, third-party services or AI generation errors beyond the scope required by law.'
        },
        {
          heading: '7. Breach Handling and Updates',
          body: 'If you violate these Terms, the Platform may issue warnings, restrict features, remove content, suspend or terminate your account as appropriate. We may update these Terms based on business or legal changes. Updated Terms will be published on this page, and continued use constitutes acceptance of the updated Terms.'
        }
      ],
      privacy: [
        {
          heading: '1. Information We Collect',
          body: 'To provide account, learning, chat, inspiration generation and shop services, we collect information you provide (such as your first name, last name, email and password at registration) and information generated during use (such as learning records, AI chat and inspiration request content, likes and favorites, orders and shipping addresses). We also collect necessary device and log information to keep the service secure and troubleshoot issues.'
        },
        {
          heading: '2. How We Use Information',
          body: 'We use the collected information to provide and maintain your account and features, save your learning and usage records, generate travel inspiration plans, improve product experience, conduct security and anti-abuse checks, and send service notifications with your consent. We do not use your personal information for purposes unrelated to the Service.'
        },
        {
          heading: '3. Storage and Protection',
          body: 'Your information is stored on servers located in the People\'s Republic of China. We take reasonable measures such as encrypted transmission, encrypted password storage and access control to protect your information. We retain your information only for the period necessary to fulfill the service purposes and as required by laws and regulations.'
        },
        {
          heading: '4. Sharing and Disclosure',
          body: 'We do not sell your personal information to any third party. To provide certain features, we may share the minimum information necessary with cloud storage, speech recognition and synthesis, AI model, payment and logistics partners, and require them to keep it confidential. We may disclose information as required by law or by judicial authorities.'
        },
        {
          heading: '5. Third-Party Services',
          body: 'Features such as AI chat and travel inspiration call third-party AI model services to process the text you submit. Voice features may call speech recognition or synthesis services, and files such as images may be stored in cloud object storage. Third-party services only process content necessary for the corresponding feature, and their own policies apply.'
        },
        {
          heading: '6. Your Rights',
          body: 'You have the right to access, correct or delete your personal information, withdraw your consent, or apply to cancel your account through the personal center or our contact channels. After cancellation we will delete or anonymize your personal information unless otherwise required by law.'
        },
        {
          heading: '7. Cookies, Local Storage and Minors',
          body: 'To keep you signed in, remember your language preference and save trip drafts, we store necessary tokens and configuration in your browser\'s local storage. You can remove this information by clearing your browser data. Minors under the age of 14 should use the Platform with the consent and guidance of their guardians.'
        },
        {
          heading: '8. Updates and Contact Us',
          body: 'We may update this Privacy Policy based on business or legal changes, and updates will be published on this page. If you have any questions, comments or complaints about this Privacy Policy or personal information protection, please contact us through the channels published on the Platform, and we will reply within a reasonable period.'
        }
      ]
    }
  },
  app: {
    title: 'Explore Guangdong',
    brand: 'Yue'
  },
  lang: {
    zh: '中文',
    en: 'English'
  },
  nav: {
    home: 'Home',
    regionExplore: 'Explore',
    regionIntro: 'Overview',
    regionNews: 'Travel Tips',
    regionAttractions: 'Attractions',
    chat: 'Chat',
    pronunciation: 'Pronunciation',
    cantoneseLearning: 'Learn',
    profile: 'Profile',
    personalCenter: 'Personal Center',
    loginRequired: 'Please sign in to use this feature'
  },
  vip: {
    title: 'VIP',
    subtitle: 'Unlock full AI travel itineraries for popular attractions with VIP.',
    statusLabel: 'Status',
    active: 'Active',
    inactive: 'Inactive',
    buyNow: 'Buy Now',
    purchased: 'Active',
    backToUnlock: 'Back',
    clearVip: 'Clear VIP (Test)',
    benefits: {
      chatUnlimited: 'Unlimited Chat',
      tests: 'Unlock all test banks',
      report: 'Detailed learning reports',
      noAds: 'Remove ads',
      ip: 'Exclusive IP avatar',
      guide: 'Exclusive guide support',
      community: 'VIP community',
      customTrip: 'Personalized itinerary plan'
    }
  },
  profile: {
    member: 'Membership',
    expire: 'Expires',
    renew: 'Renew',
    open: 'Activate VIP',
    points: 'Points',
    studyDays: 'Study Days',
    collections: 'Favorites',
    vipPrivilegeTitle: 'VIP Benefits',
    vipLimitedTime: 'Limited-time offer',
    vipPrivilegeChatUnlimited: 'Unlimited chat (Non-VIP {n}/day)',
    openNow: 'Activate now',
    myOrders: 'My Orders',
    allOrders: 'All Orders',
    order: {
      unpaid: 'To pay',
      unshipped: 'To ship',
      unreceived: 'To receive',
      uncommented: 'To review',
      refund: 'Returns'
    },
    quickEntry: 'Quick Entry',
    learningReport: 'Learning Report',
    vipExclusive: 'VIP Exclusive',
    vipMenu: {
      course: 'Exclusive courses',
      community: 'VIP community',
      tutor: 'VIP tutor',
      events: 'VIP events'
    },
    more: 'More',
    menu: {
      messages: 'Notifications',
      favorites: 'Favorites',
      history: 'History',
      mall: 'Store',
      achievements: 'Achievements',
      ranking: 'Ranking'
    },
    settings: {
      account: 'Account',
      address: 'Shipping address',
      privacy: 'Privacy',
      feedback: 'Feedback',
      customerService: 'Customer service',
      about: 'About'
    },
    ad: 'Ad',
    msg: {
      pageInProgress: 'Page is under development',
      featureInProgress: 'Feature is under development'
    },
    avatarAlt: 'User avatar'
  },
  chat: {
    title: 'Cantonese Assistant',
    quotaRemaining: '{remaining}/{limit} chats left today',
    quotaExhausted: 'Today\'s chat quota is used up. Please return tomorrow.',
    topicLabel: 'Topic:',
    collapse: 'Collapse',
    expand: 'Expand',
    placeholder: "Type a message or '/' to select skills",
    send: 'Send',
    stopGenerating: 'Stop generating',
    stopped: 'Generation stopped',
    generating: 'Generating a reply...',
    uploadFailed: 'Image upload failed',
    noReply: 'No reply yet. Please try again later.',
    sendFailed: 'Failed to send. Please retry.',
    moreComing: 'More features coming soon',
    onlyImages: 'Only image files are supported',
    micDenied: 'Microphone is unavailable. Please check permissions.',
    suggestions: {
      guangzhou: ['① Any must-try Cantonese breakfast spots in Guangzhou?', '② Which old-town streets are worth visiting?', '③ Where can I experience Cantonese opera culture?', '④ What are iconic Lingnan architecture landmarks?'],
      shenzhen: ['① What are Shenzhen local specialties?', '② Any highlights in the Qianhai area?', '③ Where to experience Hakka culture in Shenzhen?', '④ Any recommended seaside promenades?'],
      zhuhai: ['① How to plan a walk along Lover\'s Road?', '② Any family-friendly places in Hengqin?', '③ Any recommended island trips (Wailingding / Dong\'ao)?', '④ Where to eat great seafood in Zhuhai?'],
      foshan: ['① How to plan a trip to Foshan Ancestral Temple?', '② How to plan a Shunde food route?', '③ Where to try Wing Chun / martial arts experiences?', '④ Any representative Lingnan garden attractions?'],
      huizhou: ['① A one-day route for Huizhou West Lake?', '② Xunliao Bay vs. Shuangyue Bay—how to choose?', '③ Where to experience Hakka culture?', '④ Any recommended night markets for food?'],
      dongguan: ['① Any family-friendly parks in Dongguan?', '② Recommended cycling route around Songshan Lake?', '③ What are Dongguan\'s traditional foods?', '④ What are the highlights of Keyuan Garden?'],
      zhongshan: ['① Tips for visiting Sun Yat-sen\'s hometown?', '② Any recommendations for Shiqi squab in Zhongshan?', '③ Any arcade streets worth visiting?', '④ Where to go for a weekend outing?'],
      jiangmen: ['① How to plan a route for Kaiping Diaolou?', '② What\'s worth visiting in Chikan Ancient Town?', '③ Where to experience Jiangmen overseas-Chinese culture?', '④ What local snacks are must-try?'],
      zhaoqing: ['① Recommended route for Seven Star Crags?', '② Hiking tips for Dinghu Mountain?', '③ Where to find authentic Zhaoqing zongzi?', '④ Is the Xijiang night cruise worth it?'],
      hong_kong: ['① Any classic cha chaan teng recommendations?', '② Best spots to view Victoria Harbour at night?', '③ A route for Hong Kong street snacks?', '④ How to plan a one-day itinerary?'],
      macau: ['① Where to buy the best egg tarts and souvenirs?', '② How to explore the Historic Centre?', '③ Any recommendations for pork chop buns and local food?', '④ Any ideas for family-friendly activities?']
    }
  },
  translate: {
    zhToYue: 'Mandarin → Cantonese',
    yueToZh: 'Cantonese → Mandarin',
    placeholder: 'Enter text to translate',
    clear: 'Clear',
    translate: 'Translate',
    resultTitle: 'Result',
    history: 'History',
    emptyHistory: 'No history yet',
    warnInput: 'Please enter text to translate',
    warnUserId: 'User ID is not initialized',
    translating: 'Translating...',
    failed: 'Translation failed. Please try again later.',
    savedFailed: 'Translated, but failed to save history.',
    success: 'Translation succeeded',
    failedRetry: 'Translation failed. Please retry.',
    copySuccess: 'Copied',
    copyFailed: 'Copy failed',
    speaking: 'Speaking...',
    noTts: 'Text-to-speech is not supported in this browser'
  },
  pron: {
    title: 'Pronunciation Test',
    start: 'Start Test',
    startTest: 'Start',
    currentLevel: 'Current Level',
    bestScore: 'Best Score',
    testCount: 'Attempts',
    intro: {
      frameworkTitle: 'Level-based Framework',
      frameworkDesc: '4 levels for different abilities. Choose a level or take a placement test.',
      designTitle: 'Professional Question Design',
      designDesc: 'Listening, vocabulary, grammar, expression, and culture are evaluated.',
      benchmarkTitle: 'Benchmark System',
      benchmarkDesc: 'Results map clearly to level standards with guidance.'
    },
    history: {
      title: 'Test Reports',
      viewAll: 'View all',
      scoreUnit: ' pts',
      minutesUnit: ' min',
      completed: 'Completed',
      inProgress: 'In progress',
      empty: 'No records',
      emptyDesc: 'Start your first test now!'
    },
    dialog: {
      chooseType: 'Please choose a test type',
      startTitle: 'Start Pronunciation Test',
      typePlaceholder: '1. Placement test (recommended)\n2. Level 1 - Beginner\n3. Level 2 - Intermediate\n4. Level 3 - Upper\n5. Level 4 - Expert',
      chooseTypeByLevel: 'Choose test type for {level}',
      testTypeTitle: 'Test Type',
      testTypePlaceholder: '1. Full test (recommended)\n2. Listening\n3. Vocabulary\n4. Grammar\n5. Speaking\n6. Culture',
      placementTitle: 'Placement Test',
      placementDesc: 'The placement test includes typical questions across levels. About 10 minutes.'
    },
    testType: {
      full: 'Full Test',
      listening: 'Listening',
      vocabulary: 'Vocabulary',
      grammar: 'Grammar',
      speaking: 'Speaking',
      culture: 'Culture'
    },
    desc: {
      full: 'You will take the full {level} test. Estimated {minutes} minutes.',
      listening: 'Focus on listening comprehension with short dialogs and longer audio.',
      vocabulary: 'Focus on vocabulary usage with fill-in and matching questions.',
      grammar: 'Focus on grammar with error correction and transformations.',
      speaking: 'Focus on speaking with prompts and situational dialogs.',
      culture: 'Focus on Cantonese culture, including food and opera.'
    }
  },
  news: {
    title: 'Travel Tips',
    subtitle: 'Curated routes, must-see attractions, and travel advice for you',
    searchPlaceholder: 'Search news title or content...',
    cityFilter: 'City:',
    allCities: 'All cities',
    keyword: 'Keyword:',
    allKeywords: 'All',
    keywordOptions: {
      nature: 'Nature',
      travel: 'Travel',
      attraction: 'Attractions',
      ecology: 'Ecology',
      park: 'Parks'
    },
    loading: 'Loading...',
    refresh: 'Refresh',
    loadingNews: 'Loading news...',
    empty: 'No news available',
    retry: 'Reload',
    prev: 'Previous',
    next: 'Next',
    page: 'Page {current} / {total}'
  },
  newsDetail: {
    title: 'Travel Guide Details',
    defaultAuthor: 'Editor',
    like: 'Like',
    liked: 'Liked',
    collect: 'Save',
    collected: 'Saved',
    share: 'Share',
    viewOriginal: 'View original',
    loading: 'Loading...',
    copied: 'Link copied to clipboard',
    copyFailedManual: 'Copy failed. Please copy manually.',
    time: {
      justNow: 'Just now',
      minutesAgo: '{m} min ago',
      hoursAgo: '{h} hr ago',
      daysAgo: '{d} days ago'
    },
    number: {
      tenThousand: '×10k'
    }
  },
  attractions: {
    title: 'Attractions',
    subtitle: 'Greater Bay Area · Personalized trip planning',
    quotaRemaining: '{remaining}/{limit} inspiration generations left today',
    quotaExhausted: 'Today\'s inspiration quota is used up. Please return tomorrow.',
    backHome: 'Back to Home',
    customizeTrip: 'Customize Trip',
    cityLabel: 'City',
    citySelectAria: 'Select city',
    cityTip: 'Select a city to view scenery and plan your trip',
    cityDescFallback: 'Explore the city and customize your travel route.',
    cityDesc: {
      jiangmen: 'Hometown of diaolou and islands for slow travel.',
      foshan: 'Lingnan kung fu and a city of great food.',
      zhaoqing: 'A scenic city with rivers, mountains, and Seven Star Crags.',
      guangzhou: 'A historic trading hub with vibrant local life.',
      shenzhen: 'A tech city with coastal energy.',
      zhongshan: 'Birthplace of Sun Yat-sen with a relaxed pace.',
      dongguan: 'Trendy city where industry meets culture and travel.',
      huizhou: 'Mountains and sea with hot spring getaways.',
      zhuhai: 'A seaside garden city with romantic walks.',
      hong_kong: 'A skyline city with diverse culture.',
      macau: 'Historic districts and Portuguese flavors.'
    },
    citySceneryAlt: '{city} scenery',
    nearbyRecommend: '{city} highlights',
    featuresSub: 'Start with the places and traditions that give this city its character.',
    featuresLoading: 'Gathering local highlights…',
    featureFallback: {
      kaipingDiaolou: {
        title: 'Kaiping Diaolou',
        description: 'Historic watchtowers and residences shaped by overseas-Chinese heritage.'
      },
      jiangmenChenpi: {
        title: 'Jiangmen Chenpi',
        description: 'A centuries-old local specialty prized for its aroma and culinary uses.'
      },
      taishanHuangshanfan: {
        title: 'Taishan Eel Rice',
        description: 'A Jiangmen staple known for fragrant rice and tender eel.'
      },
      chikanAncientTown: {
        title: 'Chikan Ancient Town',
        description: 'A historic arcaded town and living record of overseas-Chinese culture.'
      },
      genericTitle: '{city} highlights',
      genericDescription: 'More local highlights are being organized.'
    },
    scoreTitle: '{score} pts',
    priceLabel: 'Price',
    priceUnit: '/order',
    maxPeopleLabel: 'Max',
    peopleUnit: 'people',
    scoreUnit: 'pts',
    book: 'Book',
    viewDetail: 'Details',

    booking: {
      title: 'Book a guide service',
      close: 'Close',
      myBookings: 'My bookings',
      date: 'Date',
      slot: 'Time slot',
      slotAm: 'Morning 08:00-12:00',
      slotPm: 'Afternoon 12:00-18:00',
      slotAllDay: 'All day 09:00-18:00',
      people: 'Guests',
      peopleTip: 'Up to {max} guests',
      name: 'Contact',
      namePlaceholder: 'Contact name',
      phone: 'Phone',
      phonePlaceholder: '11-digit mobile number',
      remark: 'Remark',
      remarkPlaceholder: 'Special requests (optional)',
      estTotal: 'Estimated cost',
      submit: 'Submit booking',
      submitting: 'Submitting…',
      cancel: 'Cancel',
      success: 'Booked! See "Personal Center - My Bookings"',
      fail: 'Booking failed, please try again',
      serviceMissing: 'Booking service is unavailable (backend may need a restart), please try again later',
      errDate: 'Please choose a date',
      errPastDate: 'Date cannot be earlier than today',
      errPhone: 'Please enter a valid 11-digit mobile number'
    },

    guideService: {
      title1: '{city} Classic 1-day city tour',
      title2: '{city} Food crawl + landmark check-in',
      title3: '{city} Culture & history deep dive',
      title4: '{city} Easy half-day family trip'
    },

    vip: {
      month: '/ 1 month',
      quarter: '/ 3 months',
      year: '/ 12 months',
      discount87: '13% off',
      discount71: '29% off',
      recommend: 'Recommended',
      origin45: 'Original ¥45',
      origin180: 'Original ¥180',
      unlock: 'Unlock with VIP'
    },

    planTitle: '{city} · Travel Itinerary',
    planSubtitle: 'A {count}-day itinerary generated from your preferences',
    backEdit: 'Edit',
    generatingTitle: 'Generating your travel inspiration',
    generatingSub: 'Please wait while we match city experiences to your preferences…',
    generated: 'Itinerary generated',
    planCardTitle: 'Inspiration {index}',
    dayLabel: 'Day {day}',
    warningsTitle: 'Please note',
    moodTitle: 'Mood',
    period: {
      morning: 'Morning',
      lunch: 'Lunch',
      afternoon: 'Afternoon',
      evening: 'Evening'
    },
    foodKeywords: 'Local flavors',
    cantoneseTask: {
      title: 'Local culture experience',
      scene: 'Scene',
      phrase: 'Try saying',
      meaning: 'Meaning'
    },
    tipsTitle: 'Travel tips',
    noPlans: 'No inspiration plans are available yet',
    loginRequired: 'Please sign in before generating travel inspiration',
    regionNotFound: 'City information could not be found. Please try again later.',
    generateFailed: 'Could not generate inspiration. Please try again later.',
    kv: {
      start: 'Start',
      end: 'End',
      transport: 'Transport',
      meals: 'Meals'
    },
    mealsIncluded: 'Included',
    mealsNotIncluded: 'Not included',
    sub: {
      spots: 'Spots / Stay time',
      restaurants: 'Restaurants',
      highlights: 'Highlights',
      notes: 'Notes'
    },
    spot: {
      ticket: 'Ticket',
      reservation: 'Reservation'
    },
    need: 'Required',
    noNeed: 'Not required',
    meal: {
      main: 'Main',
      light: 'Light'
    },

    customPlanTitle: '{city} · Personalized Inspiration',
    customPlanSubtitle: 'Answer a few questions and we will create city inspiration ideas for you.',
    stepTitle: 'Question {step} / {total}',
    stepSub: 'Complete the form and click Next to continue',
    stepNav: {
      s1: 'When',
      s2: 'Style',
      s3: 'Interests',
      s4: 'Preferences'
    },
    summary: {
      time: 'When',
      type: 'Style',
      interest: 'Interests',
      monthUnit: 'Mon',
      dayUnit: 'days'
    },
    back: 'Back',
    next: 'Next',
    generating: 'Generating...',
    generate: 'Generate ideas',
    yes: 'Yes',
    no: 'No',
    selectedInterests: 'Selected',
    generation: {
      organizing: 'Organizing your preferences…',
      composing: 'Combining your preferences with city highlights…',
      checking: 'Checking the ideas…',
      keepOpen: 'This usually takes a few seconds. Please keep this page open.'
    },

    step1: {
      title: 'Travel dates',
      startDate: 'Start date',
      endDate: 'End date',
      unknownDate: "I don't know the exact dates",
      month: 'Month',
      monthAria: 'Select month',
      monthOption: 'Month {m}',
      days: 'Days',
      backToDate: 'Back to exact dates'
    },
    step2: {
      title: 'Travel type',
      withKids: 'Traveling with kids?',
      withPets: 'Traveling with pets?'
    },
    travelTypes: {
      solo: 'Solo',
      partner: 'Couple',
      friends: 'Friends',
      family: 'Family'
    },
    step3: {
      title: 'What are you interested in?',
      desc: 'Select all that apply.',
      other: '+ Other'
    },
    interestTags: {
      spots: 'Attractions',
      food: 'Food',
      teahouse: 'Tea house',
      heritage: 'Heritage sites',
      museum: 'Museums',
      culture: 'Culture',
      tech: 'Tech',
      drama: 'Theatre',
      nature: 'Nature',
      shopping: 'Shopping',
      folk: 'Folk customs'
    },
    step4: {
      title: 'Preferences',
      climate: 'Climate',
      food: 'Food',
      scenery: 'Scenery',
      activity: 'Activity',
      env: 'Environment'
    },
    climate: {
      warm_humid: 'Warm & humid',
      cool_dry: 'Cool & dry',
      four_seasons: 'Four seasons',
      no_preference: 'No preference'
    },
    food: {
      chinese: 'Chinese',
      western: 'Western',
      no_preference: 'No preference'
    },
    scenery: {
      lake: 'Lakes',
      mountain: 'Mountains',
      both: 'Both'
    },
    activity: {
      exciting: 'Exciting',
      relaxing: 'Relaxing',
      no_preference: 'No preference'
    },
    env: {
      quiet: 'Quiet',
      lively: 'Lively',
      moderate: 'Moderate'
    },

    customTag: {
      title: 'Custom interest tag',
      placeholder: 'e.g. Photography, Night view, Kids playground',
      add: 'Add'
    },
    otherRecommend: 'Other recommendations',
    placeholder: {
      title: 'Guide service not found',
      text: 'Please go back to home and select again.'
    },
    guide: {
      mainAlt: '{city} guide main image',
      subAlt: '{city} guide image {index}',
      anchor: {
        overview: 'Overview',
        detail: 'Details',
        comments: 'Reviews'
      },
      k: {
        route: 'Route',
        service: 'Service',
        notice: 'Notice',
        refund: 'Refund',
        people: 'People',
        maxPeople: 'Max people',
        duration: 'Duration',
        addon: 'Add-ons'
      },
      avg: 'Average rating',
      dist: {
        good: 'Positive (≥4 stars)',
        mid: 'Neutral (2-3 stars)',
        bad: 'Negative (≤1 star)'
      }
    },
    guideText: {
      food: '{city} offers vibrant street life and a diverse food culture.',
      culture: '{city} blends historic heritage with modern urban life.',
      family: '{city} is great for families with a relaxed pace and educational options.',
      default: '{city} combines rich culture with lively city vibes.'
    },
    guideInfo: {
      route: '{city} landmarks → featured streets → signature attractions',
      service: 'Guided explanations, route planning, photo spot suggestions, and transit assistance',
      notice: 'Wear comfortable shoes; use sunscreen in summer; book popular attractions in advance',
      refund: 'Free refund 7+ days before; 30% fee for 3-7 days; 50% fee within 3 days',
      people: 'Suitable for solo / couples / friends / families',
      duration: '3-6 hours (half-day / full-day)',
      addon: 'Optional enhanced narration, pickup/drop-off, dedicated photography'
    },
    guideComments: {
      sampleUser: 'Xiaoyu',
      sampleTime: 'Sep 2025 · Friends',
      sampleText: 'Great trip experience in {city}!',
      user2: 'A-Lin',
      time2: 'Oct 2025 · Family',
      text2: 'The guide explained everything clearly. The route was well planned and the photo spots were great!',
      user3: 'Xiaoze',
      time3: 'Nov 2025 · Couple',
      text3: 'A relaxing trip with friendly service. Overall a very good experience—recommended.'
    },
    mockPlans: {
      transport: {
        metroWalk: 'Metro + walking',
        taxiWalk: 'Taxi/Ride-hailing + walking'
      },
      restaurant: {
        localMain: 'Local classic restaurant (sample)',
        popularLight: 'Popular dim sum/light meal (sample)',
        signatureMain: 'Signature dishes restaurant (sample)',
        trendingLight: 'Trending snacks collection (sample)'
      },
      stay: {
        h1_5: '1.5 hr',
        h2: '2 hr',
        h2_3: '2-3 hr'
      },
      spot: {
        a: 'City landmark A',
        b: 'Cultural street B',
        c: 'Museum/Exhibition C',
        d: 'Food street D',
        e: 'Shopping mall E'
      },
      p1: {
        title: '{city} City highlights · 1 day',
        start: '{city} Downtown',
        end: '{city} Night-view landmark',
        highlights: 'Comfortable pace with a smooth route, blending culture and food.',
        notes: 'Check opening hours in advance; travel off-peak on holidays.'
      },
      p2: {
        title: '{city} Food + shopping · half day',
        start: '{city} Food street',
        end: '{city} Business district',
        highlights: 'Great for friends/couples—eat and shop with a relaxed pace.',
        notes: 'Popular stores may have queues; keep your belongings safe.'
      }
    },
    gallery: {
      title: 'Gallery',
      close: 'Close',
      loading: 'Loading...',
      empty: 'No images',
      prev: 'Prev',
      next: 'Next'
    },
    validation: {
      fillDateOrMonth: 'Please fill in start & end dates, or choose “I don\'t know the exact dates”.',
      startNotBeforeToday: 'Start date cannot be earlier than today.',
      endNotBeforeStart: 'End date cannot be earlier than start date.',
      endNotBeyond7: 'A single suggestion can cover at most 30 days. You can generate it in sections.',
      monthRange: 'Please select a month between 1 and 12.',
      daysPositive: 'Please choose between 1 and 30 travel days.',
      chooseTravelType: 'Please choose a travel type.',
      chooseAtLeastOneTag: 'Please select at least one interest tag.'
    }
  },
  personal: {
    title: 'Personal Center',
    subtitle: 'Manage your likes, favorites and attraction bookings',
    hello: 'Hi, {name}',
    guest: 'Traveler',
    tabs: {
      likes: 'Likes',
      collects: 'Favorites',
      bookings: 'My Bookings',
      settings: 'Settings'
    },
    stats: {
      likes: 'Article likes',
      collects: 'Saved articles',
      bookings: 'Bookings'
    },
    recentInspiration: {
      title: 'Recent inspiration',
      localOnly: 'Stored only on this device and not synced across devices',
      collectEntry: 'My favorites',
      planCount: '{count} plan(s)',
      goExplore: 'Explore',
      empty: 'No inspiration generated on this device yet',
      emptyHint: 'Create a personalized plan from Popular Attractions and it will appear here.',
      untitled: 'Travel inspiration plan'
    },
    loading: 'Loading…',
    goNews: 'Browse travel guides',
    goAttractions: 'Book attractions',
    editProfile: 'Edit Profile',
    avatarLabel: 'Avatar',
    changeAvatar: 'Change',
    nicknameLabel: 'Nickname',
    nicknamePlaceholder: 'Enter a nickname',
    saving: 'Saving…',
    saveProfile: 'Save',
    profileSaved: 'Profile updated',
    profileSaveFailed: 'Save failed, please try again',
    avatarTooLarge: 'Avatar must be under 5MB',
    uploadFailed: 'Avatar upload failed, please try again',
    openArticle: 'Read article',
    emptyLikes: 'You have not liked any article yet',
    emptyCollects: 'You have not saved any article yet',
    emptyBookings: 'You have no attraction booking yet',
    emptyBookingsActive: 'No active bookings right now',
    emptyBookingsCompleted: 'No completed bookings',
    emptyBookingsCanceled: 'No cancelled bookings',
    bookingFilter: {
      all: 'All',
      active: 'Active'
    },
    cancel: 'Cancel booking',
    cancelConfirm: 'Cancel this booking?',
    cancelSuccess: 'Booking cancelled',
    cancelFailed: 'Failed to cancel, please try again',
    fields: {
      bookingNo: 'Booking No.',
      date: 'Date',
      slot: 'Time slot',
      people: 'Guests',
      peopleUnit: 'ppl',
      contact: 'Contact',
      phone: 'Phone',
      total: 'Estimated cost',
      remark: 'Remark',
      createdAt: 'Booked at',
      source: 'Source',
      city: 'City'
    },
    slot: {
      am: 'Morning',
      pm: 'Afternoon',
      allday: 'All day'
    },
    status: {
      pending: 'Pending',
      confirmed: 'Confirmed',
      canceled: 'Cancelled',
      completed: 'Completed'
    },
    settings: {
      account: 'Account & Security',
      accountDesc: 'Username, email and password',
      notifications: 'Notifications',
      notificationsDesc: 'Trip reminders and campaign alerts',
      privacy: 'Privacy Policy',
      privacyDesc: 'How we collect and use your data',
      agreement: 'Terms of Service',
      agreementDesc: 'Rules you agree to when using the app',
      language: 'Language',
      languageDesc: '简体中文 / English',
      cache: 'Clear cache',
      cacheDesc: 'Remove local temporary data (keeps you signed in)',
      cacheCleared: 'Local cache cleared',
      about: 'About Yueyin',
      aboutDesc: 'Cantonese culture and travel assistant for the Greater Bay Area',
      version: 'Version',
      logout: 'Log out',
      logoutConfirm: 'Log out now?',
      dialogTitle: 'Notice',
      dialogOk: 'Confirm',
      dialogCancel: 'Cancel',
      contentBody: 'This is the content of "{type}". You can read the full text here to learn how we use your data, your rights, and how to contact us.',
      demoNote: 'Sample text for demonstration only — replace it with your official wording.'
    }
  },
  learning: {
    levelStage: 'Stage {stage}, Part {part}',
    start: 'Start',
    currentLevel: {
      title: 'Buying clothes at a mall',
      desc: 'Learn Cantonese expressions for shopping'
    },
    level1: { title: 'Treasure rewards' },
    level2: { title: 'Basic dialogues' },
    level3: { title: 'Cultural stories' },
    level4: { title: 'Intermediate practice' },
    level5: { title: 'Challenge mode' },
    level6: { title: 'Advanced lessons' },
    msg: {
      startLearning: 'Let\'s start learning!',
      needPrerequisite: 'Please complete prerequisite levels first.',
      rewardClaimed: 'Rewards claimed!',
      heartsNotEnough: 'Not enough hearts. Please wait for recovery.',
      pageInProgress: {
        lesson: 'Lesson page is under development',
        story: 'Story page is under development',
        challenge: 'Challenge page is under development'
      }
    },
    treasure: {
      title: 'Treasure rewards',
      content: 'You got:\n• 50 points\n• 5 gems\n• New avatar frame',
      claim: 'Claim'
    },
    challenge: {
      title: 'Challenge mode',
      confirmContent: 'Challenge mode costs 2 hearts. Start now?'
    }
  },
  mine: {
    tapToLogin: 'Tap to log in',
    userId: 'ID',
    notLoggedIn: 'Not logged in',
    menu: {
      studyHistory: 'Study history'
    },
    msg: {
      featureInProgress: '{feature} is under development'
    }
  },
  home: {
    bgAlt: 'Home background'
  },
  regionExplore: {
    mapAlt: 'Map background'
  },
  cities: {
    zhaoqing: 'Zhaoqing',
    guangzhou: 'Guangzhou',
    foshan: 'Foshan',
    dongguan: 'Dongguan',
    shenzhen: 'Shenzhen',
    jiangmen: 'Jiangmen',
    huizhou: 'Huizhou',
    zhuhai: 'Zhuhai',
    hong_kong: 'Hong Kong',
    macau: 'Macau',
    zhongshan: 'Zhongshan'
  },
  study: {
    items: {
      toneNatural: 'Tone naturalness',
      pronAccuracy: 'Pronunciation accuracy',
      fluency: 'Fluency',
      errors: 'Mispronunciations'
    },
    countUnit: '{n} issues',
    viewMore: 'View more details'
  },
  regionDetail: {
    intro: 'A major hometown of overseas Chinese with over 2,000 years of history, serving as a hub for overseas affairs, trade, culture, and tourism in the Greater Bay Area.',
    ipAlt: 'Cartoon girl',
    features: 'Highlights',
    goods: 'Local goods',
    heroSubtitle: 'A Cantonese culture journey starts here',
    chipDialect: 'Cantonese',
    chipFood: 'Local food',
    chipCulture: 'Lingnan culture',
    panelFooter: 'YUEYIN · Lingnan Culture Gallery',
    emptyGoods: 'Nothing here yet — try another category',
    categories: {
      souvenir: 'Souvenirs',
      craft: 'Handicrafts',
      cultural: 'Cultural products',
      landmarks: 'Attractions',
      activities: 'Activities'
    },
    featureImages: {
      1: {
        name: 'Kaiping Diaolou',
        desc: 'Defensive residential towers and a UNESCO World Heritage site.'
      },
      2: {
        name: 'Kaiping Diaolou',
        desc: 'Defensive residential towers and a UNESCO World Heritage site.'
      }
    },
    products: {
      souvenir: {
        1: 'Dried tangerine peel cake',
        2: 'Dried tangerine peel tea',
        3: 'Mini green tangerine'
      },
      craft: {
        1: 'Handicraft 1',
        2: 'Handicraft 2',
        3: 'Handicraft 3'
      },
      cultural: {
        1: 'Cultural product 1',
        2: 'Cultural product 2',
        3: 'Cultural product 3'
      }
    }
  }
}
