export type Lang = 'en' | 'fa';
export type ThemeMode = 'light' | 'dark' | 'christmas';

export interface Dictionary {
  dir: 'ltr' | 'rtl';
  loadingTitle: string;
  loadingSubtitle: string;
  login: {
    heading: string;
    subheading: string;
    emailLabel: string;
    emailPlaceholder: string;
    phoneLabel: string;
    phonePlaceholder: string;
    sendOtp: string;
    sendingOtp: string;
    otpStepTitle: string;
    otpStepHint: string;
    otpCodeLabel: string;
    verifyButton: string;
    verifying: string;
    changeEmail: string;
    resendOtp: string;
    privacyTag: string;
  };
  nav: {
    newChat: string;
    recentChats: string;
    noChatsYet: string;
    usageQuota: string;
    supportTickets: string;
    demoRoadmap: string;
    announcements: string;
    aboutCreators: string;
    signOut: string;
    collapseSidebar: string;
    openSidebar: string;
    deleteChat: string;
  };
  themes: {
    light: string;
    dark: string;
    christmas: string;
    snowOn: string;
    snowOff: string;
  };
  chat: {
    greetingTitle: string;
    greetingSubtitle: string;
    modelLabel: string;
    inputPlaceholder: string;
    sendLabel: string;
    streamingLabel: string;
    privacyFooter: string;
    copyMessage: string;
    copied: string;
    prompts: Array<{ title: string; category: string; prompt: string }>;
  };
  systemStatus: {
    buttonLabel: string;
    modalTitle: string;
    modalSubtitle: string;
    runtimeLabel: string;
    llmLabel: string;
    kvLabel: string;
    emailLabel: string;
    defaultModelLabel: string;
    statusOnline: string;
    statusMissing: string;
    kvActive: string;
    kvMissing: string;
    resendReady: string;
    resendMissing: string;
    loading: string;
    refresh: string;
    privacyNote: string;
    fetchError: string;
  };
  usage: {
    title: string;
    subtitle: string;
    messagesSent: string;
    tokensUsed: string;
    remainingMessages: string;
    remainingTokens: string;
    billingPeriod: string;
    nextReset: string;
    autoResetNote: string;
    privacyNote: string;
  };
  tickets: {
    title: string;
    subtitle: string;
    newTicketHeading: string;
    subjectLabel: string;
    subjectPlaceholder: string;
    categoryLabel: string;
    categories: {
      proof_bug: string;
      account: string;
      feature_request: string;
      academic_feedback: string;
    };
    descriptionLabel: string;
    descriptionPlaceholder: string;
    submitButton: string;
    submitting: string;
    historyHeading: string;
    emptyState: string;
    statusLabels: {
      open: string;
      in_review: string;
      resolved: string;
    };
    adminReplyLabel: string;
  };
  demo: {
    title: string;
    subtitle: string;
    roadmapHeading: string;
    roadmapItems: Array<{ quarter: string; title: string; detail: string; status: string }>;
    gameHeading: string;
    gameSubtitle: string;
    gameStart: string;
    gameRestart: string;
    gamePause: string;
    gameResume: string;
    gameScore: string;
    gameBest: string;
    gameCombo: string;
    gameControls: string;
    gameOverTitle: string;
  };
  announcements: {
    title: string;
    subtitle: string;
    empty: string;
    categories: {
      academic: string;
      model_update: string;
      system: string;
    };
  };
  about: {
    title: string;
    subtitle: string;
    missionHeading: string;
    missionBody: string;
    teamHeading: string;
    teamMembers: Array<{ name: string; role: string; focus: string }>;
    architectureHeading: string;
    architectureNote: string;
    viewCloudflareFiles: string;
    hideCloudflareFiles: string;
    versionLabel: string;
  };
  common: {
    close: string;
    errorPrefix: string;
    langToggle: string;
  };
}

export const DICTIONARY: Record<Lang, Dictionary> = {
  en: {
    dir: 'ltr',
    loadingTitle: 'EulerLab Research',
    loadingSubtitle: 'Initializing mathematical workspace & KaTeX engine',
    login: {
      heading: 'Mathematical Research Assistant',
      subheading: 'Sign in with your academic email to access proofs, modeling, and literature synthesis.',
      emailLabel: 'Academic Email',
      emailPlaceholder: 'student@math.university.edu',
      phoneLabel: 'Phone Number (Optional)',
      phonePlaceholder: '+1 (555) 014-8920',
      sendOtp: 'Send Verification Code',
      sendingOtp: 'Sending Code...',
      otpStepTitle: 'Verify Your Email',
      otpStepHint: 'Enter the 6-digit one-time code sent via Resend to',
      otpCodeLabel: '6-Digit Verification Code',
      verifyButton: 'Verify & Enter Workspace',
      verifying: 'Verifying...',
      changeEmail: 'Change email',
      resendOtp: 'Resend code',
      privacyTag: 'Text-only storage in Cloudflare KV · Resend OTP auth',
    },
    nav: {
      newChat: 'New Research Thread',
      recentChats: 'Recent Derivations',
      noChatsYet: 'No saved derivations yet.',
      usageQuota: 'Monthly Usage',
      supportTickets: 'Support Tickets',
      demoRoadmap: 'Roadmap & Break Game',
      announcements: 'Announcements',
      aboutCreators: 'About & Status',
      signOut: 'Sign Out',
      collapseSidebar: 'Collapse sidebar',
      openSidebar: 'Open sidebar',
      deleteChat: 'Delete conversation',
    },
    themes: {
      light: 'Daylight',
      dark: 'Slate Dark',
      christmas: 'Festive',
      snowOn: 'Snow On',
      snowOff: 'Snow Off',
    },
    chat: {
      greetingTitle: 'What theorem or model are we exploring today?',
      greetingSubtitle:
        'Select a model above and ask for proofs, PDE derivations, numerical code, or literature synthesis.',
      modelLabel: 'Active Model',
      inputPlaceholder:
        'Ask a theorem, proof step, differential equation, or numerical algorithm (LaTeX supported)...',
      sendLabel: 'Send prompt',
      streamingLabel: 'Synthesizing proof...',
      privacyFooter:
        'Text-only storage policy active in Cloudflare KV_STORE. Verify critical proof steps independently.',
      copyMessage: 'Copy text',
      copied: 'Copied',
      prompts: [
        {
          title: 'Banach Fixed-Point Theorem',
          category: 'Functional Analysis',
          prompt:
            'Prove the Banach Fixed-Point Theorem on a complete metric space $(X, d)$ and give an application to ODE Picard iteration.',
        },
        {
          title: 'Heat Equation via Fourier Series',
          category: 'Partial Differential Equations',
          prompt:
            'Solve the 1D heat equation $u_t = \\alpha u_{xx}$ on $[0, L]$ with homogeneous Dirichlet boundary conditions using separation of variables.',
        },
        {
          title: 'Runge-Kutta 4th Order in Python',
          category: 'Numerical Analysis',
          prompt:
            'Derive the classical RK4 method and write clean Python code using NumPy to integrate the Lorenz system.',
        },
        {
          title: 'Spectral Theorem for Symmetric Matrices',
          category: 'Linear Algebra',
          prompt:
            'Explain the Spectral Theorem for real symmetric matrices $A = A^T$ and show how it connects to quadratic forms.',
        },
      ],
    },
    systemStatus: {
      buttonLabel: 'Service Status',
      modalTitle: 'Service & Cloudflare Status',
      modalSubtitle:
        'Live runtime diagnostics for Cloudflare KV storage, Resend OTP delivery, and AI inference.',
      runtimeLabel: 'Edge Runtime',
      llmLabel: 'AI Inference Gateway',
      kvLabel: 'Cloudflare KV_STORE',
      emailLabel: 'Resend Email Delivery',
      defaultModelLabel: 'Default Model',
      statusOnline: 'Connected & Ready',
      statusMissing: 'LLM Credentials Not Set',
      kvActive: 'Bound & Active',
      kvMissing: 'Not Bound in Cloudflare Settings',
      resendReady: 'RESEND_API_KEY Configured',
      resendMissing: 'RESEND_API_KEY Missing',
      loading: 'Checking service health...',
      refresh: 'Refresh Status',
      privacyNote:
        'Only plain-text prompts and responses are stored in KV_STORE; binary files and images are rejected.',
      fetchError: 'Unable to fetch /api/health status.',
    },
    usage: {
      title: 'Monthly Usage & Quota',
      subtitle: 'Automatic monthly reset enforced by the Cloudflare Worker on the 1st of each UTC month.',
      messagesSent: 'Messages Sent',
      tokensUsed: 'Estimated Tokens',
      remainingMessages: 'Remaining Messages',
      remainingTokens: 'Remaining Token Budget',
      billingPeriod: 'Active Period',
      nextReset: 'Next Automatic Reset',
      autoResetNote: 'Quotas reset automatically without manual intervention when a new calendar month begins.',
      privacyNote: 'Only plain-text prompts and responses are counted and stored.',
    },
    tickets: {
      title: 'Academic Support & Feedback',
      subtitle: 'Report proof rendering issues, account inquiries, or feature requests stored in KV_STORE.',
      newTicketHeading: 'Submit a New Ticket',
      subjectLabel: 'Subject',
      subjectPlaceholder: 'e.g., Request support for commutative diagrams',
      categoryLabel: 'Category',
      categories: {
        proof_bug: 'Proof / KaTeX Rendering',
        account: 'Account & Quota',
        feature_request: 'Feature Request',
        academic_feedback: 'Academic Feedback',
      },
      descriptionLabel: 'Description',
      descriptionPlaceholder:
        'Describe your mathematical workflow, expected behavior, or feedback...',
      submitButton: 'Submit Ticket',
      submitting: 'Submitting...',
      historyHeading: 'Your Submitted Tickets',
      emptyState: 'No support tickets submitted yet.',
      statusLabels: {
        open: 'Open',
        in_review: 'In Review',
        resolved: 'Resolved',
      },
      adminReplyLabel: 'Department Reply',
    },
    demo: {
      title: 'Upcoming Capabilities & Study Break',
      subtitle:
        'Preview upcoming department tools and take a quick study break with Campus Theorem Runner.',
      roadmapHeading: 'Platform Roadmap',
      roadmapItems: [
        {
          quarter: 'Q1 2027',
          title: 'LaTeX-to-PDF Thesis Compiler',
          detail:
            'Compile multi-chapter Persian & English XeLaTeX theses with automated bibliography validation.',
          status: 'In Prototype',
        },
        {
          quarter: 'Q1 2027',
          title: 'Interactive 2D/3D Function & Phase Plotter',
          detail: 'Visualize vector fields, eigenvalues, and phase portraits inline beside proofs.',
          status: 'Planned',
        },
        {
          quarter: 'Q2 2027',
          title: 'Symbolic Verification Sandbox',
          detail:
            'Cross-check integral and matrix identities directly against a deterministic CAS kernel.',
          status: 'Researching',
        },
      ],
      gameHeading: 'Campus Theorem Runner',
      gameSubtitle:
        'Jump over deadlines and integral hurdles, collect golden Sigma tokens, and clear your mind.',
      gameStart: 'Start Run',
      gameRestart: 'Play Again',
      gamePause: 'Pause',
      gameResume: 'Resume',
      gameScore: 'SCORE',
      gameBest: 'BEST',
      gameCombo: 'SIGMA',
      gameControls: 'Space / Arrow Up / Tap to Jump · P to Pause · R to Restart',
      gameOverTitle: 'Study Break Complete',
    },
    announcements: {
      title: 'Announcements & Academic News',
      subtitle: 'Department notices, AI model updates, and governance bulletins.',
      empty: 'No announcements published yet.',
      categories: {
        academic: 'Academic',
        model_update: 'Model Update',
        system: 'System Policy',
      },
    },
    about: {
      title: 'About EulerLab & Service Architecture',
      subtitle:
        'Built specifically for Mathematics and Applications (ریاضی و کاربردها) students and researchers.',
      missionHeading: 'Academic Mission',
      missionBody:
        'EulerLab pairs Google Gemini-inspired clarity with rigorous mathematical typesetting, bilingual Persian/English RTL support, Resend OTP authentication, and edge-native Cloudflare Workers + KV architecture.',
      teamHeading: 'Core Architecture & Contributors',
      teamMembers: [
        {
          name: 'Dr. Mina Farhadi',
          role: 'Faculty Advisor · Applied Analysis',
          focus: 'Proof Verification & Curriculum Alignment',
        },
        {
          name: 'Arash Kiani',
          role: 'Principal Systems Architect',
          focus: 'Cloudflare Workers, KV Storage & JWT Auth',
        },
        {
          name: 'Sara Tehrani',
          role: 'Frontend & Typography Engineer',
          focus: 'Bilingual RTL Engine, KaTeX & Responsive Workspace',
        },
      ],
      architectureHeading: '100% Cloudflare Ecosystem Blueprint',
      architectureNote:
        'Inspect or copy the wrangler.toml and Cloudflare Worker configuration.',
      viewCloudflareFiles: 'Show Cloudflare Config',
      hideCloudflareFiles: 'Hide Cloudflare Config',
      versionLabel: 'Release',
    },
    common: {
      close: 'Close',
      errorPrefix: 'Error',
      langToggle: 'فارسی',
    },
  },
  fa: {
    dir: 'rtl',
    loadingTitle: 'آزمایشگاه پژوهشی اویلر',
    loadingSubtitle: 'در حال آماده‌سازی فضای کار ریاضی و موتور KaTeX',
    login: {
      heading: 'دستیار هوش مصنوعی پژوهش ریاضی',
      subheading: 'با ایمیل دانشگاهی خود وارد شوید تا به اثبات قضایا، مدل‌سازی و مرور ادبیات دسترسی داشته باشید.',
      emailLabel: 'ایمیل دانشگاهی',
      emailPlaceholder: 'student@math.university.edu',
      phoneLabel: 'شماره تماس (اختیاری)',
      phonePlaceholder: '+98 912 000 0000',
      sendOtp: 'ارسال کد تایید یک‌بارمصرف',
      sendingOtp: 'در حال ارسال کد...',
      otpStepTitle: 'تایید ایمیل دانشگاهی',
      otpStepHint: 'کد ۶ رقمی ارسال‌شده از طریق Resend به نشانی زیر را وارد کنید:',
      otpCodeLabel: 'کد تایید ۶ رقمی',
      verifyButton: 'تایید و ورود به فضای کار',
      verifying: 'در حال بررسی...',
      changeEmail: 'تغییر ایمیل',
      resendOtp: 'ارسال مجدد کد',
      privacyTag: 'ذخیره‌سازی صرفاً متنی در Cloudflare KV · احراز هویت ایمیلی',
    },
    nav: {
      newChat: 'گفتگوی پژوهشی جدید',
      recentChats: 'اثبات‌ها و گفتگوهای اخیر',
      noChatsYet: 'هنوز گفتگویی ذخیره نشده است.',
      usageQuota: 'مصرف و سهمیه ماهانه',
      supportTickets: 'تیکت پشتیبانی',
      demoRoadmap: 'نقشه راه و بازی کوتاه',
      announcements: 'اطلاعیه‌ها و اخبار',
      aboutCreators: 'درباره سامانه',
      signOut: 'خروج از حساب',
      collapseSidebar: 'بستن نوار کناری',
      openSidebar: 'باز کردن نوار کناری',
      deleteChat: 'حذف گفتگو',
    },
    themes: {
      light: 'روز روشن',
      dark: 'شب تیره',
      christmas: 'جشن زمستانی',
      snowOn: 'بارش برف روشن',
      snowOff: 'بارش برف خاموش',
    },
    chat: {
      greetingTitle: 'امروز روی چه قضیه یا مدلی پژوهش می‌کنیم؟',
      greetingSubtitle:
        'مدل مورد نظر را از نوار بالا انتخاب کنید و برای اثبات قضایا، حل معادلات دیفرانسیل، کد عددی یا مرور منابع بپرسید.',
      modelLabel: 'مدل فعال',
      inputPlaceholder:
        'سوال ریاضی، گام اثبات، معادله دیفرانسیل یا الگوریتم عددی را بنویسید (پشتیبانی از LaTeX)...',
      sendLabel: 'ارسال پیام',
      streamingLabel: 'در حال نگارش اثبات...',
      privacyFooter:
        'سیاست ذخیره‌سازی صرفاً متنی در Cloudflare KV_STORE فعال است. گام‌های کلیدی اثبات را مستقل بررسی کنید.',
      copyMessage: 'کپی متن',
      copied: 'کپی شد',
      prompts: [
        {
          title: 'قضیه نقطه ثابت باناخ',
          category: 'آنالیز تابعی',
          prompt:
            'قضیه نقطه ثابت باناخ را در فضای متریک کامل $(X, d)$ اثبات کنید و کاربرد آن را در تکرار پیکارد برای ODE توضیح دهید.',
        },
        {
          title: 'معادله گرما با سری فوریه',
          category: 'معادلات دیفرانسیل جزئی',
          prompt:
            'معادله گرمای یک‌بعدی $u_t = \\alpha u_{xx}$ را روی $[0, L]$ با شرایط مرزی دیریکله همگن و روش جداسازی متغیرها حل کنید.',
        },
        {
          title: 'روش رانگ-کوتا مرتبه ۴ در پایتون',
          category: 'آنالیز عددی',
          prompt:
            'روش کلاسیک RK4 را استخراج کرده و کد تمیز پایتون با NumPy برای انتگرال‌گیری از سیستم لورنتس بنویسید.',
        },
        {
          title: 'قضیه طیفی ماتریس‌های متقارن',
          category: 'جبر خطی',
          prompt:
            'قضیه طیفی برای ماتریس‌های متقارن حقیقی $A = A^T$ را بیان کرده و ارتباط آن را با فرم‌های درجه دوم نشان دهید.',
        },
      ],
    },
    systemStatus: {
      buttonLabel: 'وضعیت سرویس',
      modalTitle: 'درباره سامانه / وضعیت سرویس',
      modalSubtitle:
        'پایش زنده حافظه KV، سرویس ایمیل Resend و درگاه استنتاج هوش مصنوعی بر بستر Cloudflare Workers.',
      runtimeLabel: 'محیط اجرا',
      llmLabel: 'درگاه استنتاج هوش مصنوعی',
      kvLabel: 'حافظه Cloudflare KV_STORE',
      emailLabel: 'ارسال ایمیل Resend',
      defaultModelLabel: 'مدل پیش‌فرض',
      statusOnline: 'متصل و آماده پاسخ‌گویی',
      statusMissing: 'تنظیمات مدل کامل نیست',
      kvActive: 'متصل و فعال',
      kvMissing: 'در تنظیمات Cloudflare متصل نیست',
      resendReady: 'RESEND_API_KEY تنظیم شده',
      resendMissing: 'RESEND_API_KEY تنظیم نشده',
      loading: 'در حال بررسی وضعیت سرویس...',
      refresh: 'بروزرسانی وضعیت',
      privacyNote:
        'تنها متن خالص پرسش و پاسخ‌ها در KV_STORE ذخیره می‌شود و فایل یا تصویر باینری پذیرفته نمی‌گردد.',
      fetchError: 'خطا در دریافت وضعیت از /api/health.',
    },
    usage: {
      title: 'مصرف و سهمیه ماهانه',
      subtitle: 'بازنشانی خودکار سهمیه در روز اول هر ماه میلادی توسط Cloudflare Worker انجام می‌شود.',
      messagesSent: 'پیام‌های ارسالی',
      tokensUsed: 'توکن‌های مصرفی تخمینی',
      remainingMessages: 'پیام‌های باقی‌مانده',
      remainingTokens: 'سهمیه توکن باقی‌مانده',
      billingPeriod: 'دوره فعال',
      nextReset: 'زمان بازنشانی خودکار بعدی',
      autoResetNote: 'با شروع ماه جدید، سهمیه به صورت خودکار بدون نیاز به اقدام دستی صفر می‌شود.',
      privacyNote: 'تنها متن خالص پرسش و پاسخ‌ها شمارش و ذخیره می‌گردد.',
    },
    tickets: {
      title: 'پشتیبانی علمی و بازخورد',
      subtitle: 'گزارش خطای رندر ریاضی، پرسش‌های حساب کاربری یا پیشنهاد ویژگی جدید با ذخیره در KV_STORE.',
      newTicketHeading: 'ثبت تیکت جدید',
      subjectLabel: 'موضوع',
      subjectPlaceholder: 'مثلاً: درخواست پشتیبانی از نمودارهای جابجایی',
      categoryLabel: 'دسته‌بندی',
      categories: {
        proof_bug: 'خطای اثبات / KaTeX',
        account: 'حساب و سهمیه',
        feature_request: 'پیشنهاد قابلیت جدید',
        academic_feedback: 'بازخورد علمی',
      },
      descriptionLabel: 'توضیحات',
      descriptionPlaceholder: 'جزئیات نیاز پژوهشی، رفتار مورد انتظار یا بازخورد خود را بنویسید...',
      submitButton: 'ارسال تیکت',
      submitting: 'در حال ارسال...',
      historyHeading: 'تیکت‌های ثبت‌شده شما',
      emptyState: 'هنوز تیکتی ثبت نکرده‌اید.',
      statusLabels: {
        open: 'باز',
        in_review: 'در حال بررسی',
        resolved: 'پاسخ‌داده‌شده',
      },
      adminReplyLabel: 'پاسخ دانشکده',
    },
    demo: {
      title: 'قابلیت‌های آتی و زنگ تفریح',
      subtitle: 'ابزارهای آینده پلتفرم را ببینید و با بازی کوتاه دانشجویی ذهن خود را تازه کنید.',
      roadmapHeading: 'نقشه راه پلتفرم',
      roadmapItems: [
        {
          quarter: 'زمستان ۱۴۰۵',
          title: 'کامپایلر پایان‌نامه LaTeX به PDF',
          detail:
            'کامپایل پایان‌نامه‌های چندفصلی فارسی و انگلیسی با XeLaTeX و اعتبارسنجی خودکار منابع.',
          status: 'در حال پیش‌ساخت',
        },
        {
          quarter: 'بهار ۱۴۰۶',
          title: 'راسم تعاملی توابع و فضای فاز',
          detail: 'نمایش میدان‌های برداری، مقادیر ویژه و پرتره‌های فاز در کنار اثبات‌ها.',
          status: 'برنامه‌ریزی‌شده',
        },
        {
          quarter: 'تابستان ۱۴۰۶',
          title: 'تاییدگر نمادین جبر و انتگرال',
          detail: 'بررسی خودکار تساوی‌های انتگرالی و ماتریسی با هسته محاسبات نمادین.',
          status: 'در حال پژوهش',
        },
      ],
      gameHeading: 'دونده قضایای پردیس',
      gameSubtitle:
        'از روی موانع انتگرالی بپرید، نشان‌های طلایی سیگما را جمع کنید و استراحت کوتاهی داشته باشید.',
      gameStart: 'شروع بازی',
      gameRestart: 'بازی مجدد',
      gamePause: 'توقف',
      gameResume: 'ادامه',
      gameScore: 'امتیاز',
      gameBest: 'رکورد',
      gameCombo: 'سیگما',
      gameControls: 'Space / فلش بالا / لمس برای پرش · P برای توقف · R برای شروع مجدد',
      gameOverTitle: 'پایان زنگ تفریح',
    },
    announcements: {
      title: 'اطلاعیه‌ها و اخبار علمی',
      subtitle: 'اعلامیه‌های دانشکده، به‌روزرسانی مدل‌های هوش مصنوعی و قوانین سامانه.',
      empty: 'اطلاعیه‌ای منتشر نشده است.',
      categories: {
        academic: 'علمی',
        model_update: 'به‌روزرسانی مدل',
        system: 'سیاست سامانه',
      },
    },
    about: {
      title: 'درباره EulerLab و معماری سامانه',
      subtitle: 'طراحی‌شده ویژه دانشجویان و پژوهشگران رشته ریاضی و کاربردها.',
      missionHeading: 'ماموریت علمی',
      missionBody:
        'EulerLab سادگی رابط الهام‌گرفته از Google Gemini را با نگارش دقیق ریاضی، پشتیبانی کامل دوزبانه فارسی و انگلیسی، تایید هویت ایمیلی Resend و معماری Cloudflare Workers + KV ترکیب می‌کند.',
      teamHeading: 'معماران و همکاران پروژه',
      teamMembers: [
        {
          name: 'دکتر مینا فرهادی',
          role: 'مشاور علمی · آنالیز کاربردی',
          focus: 'اعتبارسنجی برهان‌ها و هم‌راستایی درسی',
        },
        {
          name: 'آرش کیانی',
          role: 'معمار ارشد سیستم',
          focus: 'Cloudflare Workers، حافظه KV و امنیت JWT',
        },
        {
          name: 'سارا تهرانی',
          role: 'مهندس فرانت‌اند و تایپوگرافی',
          focus: 'موتور دوزبانه راست‌به‌چپ، KaTeX و رابط کاربری واکنش‌گرا',
        },
      ],
      architectureHeading: 'معماری بومی Cloudflare Workers',
      architectureNote:
        'پیکربندی wrangler.toml و ساختار سرویس را مشاهده یا کپی کنید.',
      viewCloudflareFiles: 'نمایش پیکربندی Cloudflare',
      hideCloudflareFiles: 'بستن پیکربندی Cloudflare',
      versionLabel: 'نسخه',
    },
    common: {
      close: 'بستن',
      errorPrefix: 'خطا',
      langToggle: 'English',
    },
  },
};
