export default {
  common: {
    confirm: '确定',
    cancel: '取消'
  },

  userMenu: {
    profile: '个人中心',
    logout: '退出登录'
  },

  auth: {
    brandTitle: '智启粤韵',
    showPassword: '显示密码',
    hidePassword: '隐藏密码',
    login: {
      title: '登录',
      subtitle: '登录您的账号',
      email: '电子邮件',
      emailPlaceholder: '输入您的电子邮件地址',
      password: '密码',
      passwordPlaceholder: '输入密码',
      forgot: '忘记密码了吗？',
      reset: '发送重置码',
      rememberEmail: '记住邮箱',
      submit: '登录',
      submitting: '登录中...',
      noAccount: '还没有账号？',
      toRegister: '注册 →',
      ok: '登录成功',
      fail: '登录失败',
      resetNotReady: '该功能暂未开放',
      resetDialogTitle: '找回密码',
      resetDialogDesc: '输入注册邮箱，我们会发送 6 位验证码。',
      resetEmailLabel: '注册邮箱',
      resetCodeLabel: '邮箱验证码',
      resetCodePlaceholder: '请输入6位验证码',
      sendCode: '发送验证码',
      resendCode: '重新发送',
      resendIn: '{seconds}s 后重发',
      newPassword: '新密码',
      newPasswordPlaceholder: '8-64位，需含字母和数字',
      newPasswordHint: '密码需为 8-64 位，且至少包含字母和数字',
      confirmPassword: '确认新密码',
      confirmPasswordPlaceholder: '再次输入新密码',
      confirmReset: '重置密码',
      processing: '处理中...',
      resetSuccess: '密码已重置，请使用新密码登录',
      resetRequested: '如果该邮箱已注册，验证码已发送',
      resetEmailRequired: '请输入注册邮箱',
      resetEmailInvalid: '请输入正确的邮箱地址',
      resetCodeInvalid: '请输入6位数字验证码',
      resetPasswordInvalid: '新密码需为8-64位，且至少包含字母和数字',
      resetPasswordMismatch: '两次输入的新密码不一致',
      resetFailed: '密码重置失败，请稍后重试'
    },
    register: {
      title: '让我们创建你的账户',
      hasAccount: '已经有账号了吗？',
      toLogin: '登录 →',
      firstName: '名字',
      firstNamePlaceholder: '你的名字',
      lastName: '姓氏',
      lastNamePlaceholder: '你的姓氏',
      email: '电子邮件',
      emailPlaceholder: '输入您的电子邮件地址',
      password: '密码',
      passwordPlaceholder: '8-64位，需含字母和数字',
      confirm: '密码确认',
      confirmPlaceholder: '确认密码',
      agreePrefix: '注册即表示您同意',
      termsLink: '《服务条款》',
      agreeAnd: '和',
      privacyLink: '《隐私政策》',
      agreeSuffix: '。',
      submit: '继续',
      submitting: '提交中...',
      ok: '注册成功',
      fail: '注册失败',
      err: {
        firstNameRequired: '请输入名字',
        lastNameRequired: '请输入姓氏',
        emailRequired: '请输入电子邮件',
        emailInvalid: '电子邮件格式不正确',
        passwordRequired: '请输入密码',
        passwordLen: '密码长度需为 8-64 位',
        passwordRule: '密码需包含至少一个字母和一个数字',
        confirmRequired: '请确认密码',
        confirmMismatch: '两次输入的密码不一致',
        agreeRequired: '请勾选同意服务条款和隐私政策'
      }
    },
    legal: {
      termsTitle: '服务条款',
      privacyTitle: '隐私政策',
      updatedAt: '更新日期：2026年12月28日',
      close: '我知道了',
      terms: [
        {
          heading: '一、服务说明',
          body: '「智启粤韵」（以下简称“本平台”）是一个面向粤港澳大湾区粤语学习与文化探索的在线平台，提供地区探索、旅游攻略、热门景点、粤趣对话、粤音测试、粤趣学习、粤游灵感方案、商城及会员等服务。您注册或使用本平台，即表示已阅读并同意本条款。'
        },
        {
          heading: '二、账号注册与使用',
          body: '您应使用真实、准确的邮箱信息注册账号，并妥善保管账号和密码，不得将账号出借、转让或提供给他人使用。因您保管不善造成的损失由您自行承担。如发现账号被他人冒用，请及时联系我们。'
        },
        {
          heading: '三、用户行为规范',
          body: '您在使用本平台时应遵守中华人民共和国法律法规，不得发布违法违规、侵犯他人权益或扰乱平台秩序的内容；不得恶意刷接口、批量注册、爬取数据、攻击系统，或利用 AI 服务生成违法、虚假、侵权信息。'
        },
        {
          heading: '四、内容与知识产权',
          body: '本平台提供的界面、文字、图片、音频、课程、题库及软件等知识产权归本平台或相关权利人所有，未经许可不得复制、传播或用于商业用途。粤趣对话、粤游灵感等 AI 生成内容仅供参考，不构成出行、消费或医疗等专业建议，景点开放时间、预约方式、票价及交通信息请以官方渠道为准。'
        },
        {
          heading: '五、会员与付费服务',
          body: '平台上部分功能或内容可能需要开通会员或付费后使用，具体权益、价格、服务期限以购买页面展示为准。虚拟服务一经开通，除法律法规另有规定或平台另有说明外，不支持退款或转让。'
        },
        {
          heading: '六、服务变更、中断与免责',
          body: '本平台可能因系统维护、升级、第三方服务异常或不可抗力等原因暂停或中断部分服务，并会在合理范围内提前通知。我们会尽力保障服务稳定与内容准确，但不对因网络故障、第三方服务或 AI 生成误差造成的损失承担超出法律规定范围的责任。'
        },
        {
          heading: '七、违约处理与条款更新',
          body: '如您违反本条款，本平台有权视情况采取警告、限制功能、删除内容、暂停或终止账号等措施。本平台可根据业务发展或法律法规变化更新本条款，更新后的条款将在本页面公布，继续使用即视为接受更新后的内容。'
        }
      ],
      privacy: [
        {
          heading: '一、我们收集的信息',
          body: '为向您提供账号、学习、对话、灵感生成及商城等服务，我们会收集您主动提供的信息（如注册时填写的名字、姓氏、邮箱及密码），以及您在使用过程中产生的学习记录、粤趣对话与灵感请求内容、点赞收藏、订单与收货地址等信息。我们还会收集必要的设备信息、日志信息用于保障服务安全与排查故障。'
        },
        {
          heading: '二、信息的使用',
          body: '我们将收集的信息用于提供和维护账号与各项功能、保存您的学习与使用记录、生成粤游灵感方案、改进产品体验、进行安全风控与防作弊，以及在征得您同意后向您发送服务通知。我们不会将您的个人信息用于与服务无关的用途。'
        },
        {
          heading: '三、信息的存储与保护',
          body: '您的信息将存储于中华人民共和国境内的服务器。我们会采取加密传输、密码加密存储、访问权限控制等合理措施保护您的信息安全。我们仅在实现服务目的所必需的期限内以及法律法规要求的期限内保存您的信息。'
        },
        {
          heading: '四、信息共享与披露',
          body: '我们不会向任何第三方出售您的个人信息。为完成部分功能，我们可能向云存储、语音识别与合成、AI 模型服务、支付及物流等必要合作方提供实现该功能所需的最小信息，并要求其遵守保密义务。在法律法规要求或司法机关依法要求时，我们可能依法披露相关信息。'
        },
        {
          heading: '五、第三方服务说明',
          body: '本平台的粤趣对话、粤游灵感等功能会调用第三方 AI 模型服务处理您提交的文本内容；语音相关功能可能调用语音识别或语音合成服务；图片等文件可能存储于云对象存储服务。第三方服务仅会处理完成对应功能所必需的内容，具体规则以其官方政策为准。'
        },
        {
          heading: '六、您的权利',
          body: '您有权查询、更正、删除您的个人信息，或撤回已作出的授权同意，也可以在个人中心或通过联系方式申请注销账号。注销后我们将删除或匿名化处理您的个人信息，法律法规另有规定的除外。'
        },
        {
          heading: '七、Cookie、本地存储与未成年人保护',
          body: '为保持登录状态、记住语言偏好及保存行程草稿，我们会在您的浏览器本地存储中保存必要的 Token 和配置信息，您可以通过清除浏览器数据移除这些信息。未满十四周岁的未成年人应在监护人同意和指导下使用本平台。'
        },
        {
          heading: '八、政策更新与联系我们',
          body: '我们可能根据业务变化或法律法规要求更新本隐私政策，更新内容将在本页面公布。如您对本隐私政策或个人信息保护有任何疑问、意见或投诉，请通过平台公布的联系方式与我们联系，我们会在合理期限内予以回复。'
        }
      ]
    }
  },
  app: {
    title: '粤地探索',
    brand: '粤韵'
  },

  lang: {
    zh: '中',
    en: 'English'
  },
  nav: {
    home: '首页',
    regionExplore: '粤地探索',
    regionIntro: '地区简介',
    regionNews: '旅游攻略',
    regionAttractions: '热门景点',
    chat: '粤趣对话',
    pronunciation: '粤音测试',
    cantoneseLearning: '粤趣学习',
    profile: '个人信息',
    personalCenter: '个人中心',
    loginRequired: '该功能需要登录才能使用'
  },
  vip: {
    title: '会员',
    subtitle: '开通会员后可解锁热门景点中的完整 AI 行程方案',
    statusLabel: '当前状态',
    active: '已开通',
    inactive: '未开通',
    buyNow: '立即购买',
    purchased: '已开通',
    backToUnlock: '返回解锁',
    clearVip: '清除会员（测试用）',
    benefits: {
      chatUnlimited: '粤趣对话无限次',
      tests: '解锁所有测试题库',
      report: '学习报告详细分析',
      noAds: '去除广告',
      ip: '专属IP形象',
      guide: '专属导游指导',
      community: '会员社群交流',
      customTrip: '个性定制行程方案'
    }
  },
  profile: {
    member: '会员',
    expire: '到期',
    renew: '续费会员',
    open: '开通会员',
    points: '积分',
    studyDays: '学习天数',
    collections: '收藏',
    vipPrivilegeTitle: '会员特权',
    vipLimitedTime: '限时优惠中',
    vipPrivilegeChatUnlimited: '粤趣对话无限次（非会员每天{n}次）',
    openNow: '立即开通',
    myOrders: '我的订单',
    allOrders: '全部订单',
    order: {
      unpaid: '待付款',
      unshipped: '待发货',
      unreceived: '待收货',
      uncommented: '待评价',
      refund: '退换货'
    },
    quickEntry: '快捷入口',
    learningReport: '学习报告',
    vipExclusive: '会员专属',
    vipMenu: {
      course: '专属课程',
      community: '会员社群',
      tutor: '专属导师',
      events: '会员活动'
    },
    more: '更多功能',
    menu: {
      messages: '消息通知',
      favorites: '我的收藏',
      history: '浏览足迹',
      mall: '文创商城',
      achievements: '成就徽章',
      ranking: '学习排行'
    },
    settings: {
      account: '账号设置',
      address: '收货地址',
      privacy: '隐私设置',
      feedback: '意见反馈',
      customerService: '在线客服',
      about: '关于我们'
    },
    ad: '广告',
    msg: {
      pageInProgress: '页面开发中',
      featureInProgress: '功能开发中'
    },
    avatarAlt: '用户头像'
  },
  chat: {
    title: '粤语小助手',
    quotaRemaining: '今日还可对话 {remaining}/{limit} 次',
    quotaExhausted: '今日对话额度已用完，请明天再来',
    topicLabel: '当前话题：',
    collapse: '收起',
    expand: '展开',
    placeholder: "发消息或输入‘/’选择技能",
    send: '发送',
    stopGenerating: '停止生成',
    stopped: '已停止生成',
    generating: '正在生成回复中...',
    uploadFailed: '图片上传失败',
    noReply: '暂时没有回复，请稍后重试',
    sendFailed: '发送失败，请重试',
    moreComing: '更多功能开发中',
    onlyImages: '仅支持图片文件',
    micDenied: '无法使用麦克风，请检查权限',
    suggestions: {
      guangzhou: ['①广州地道早茶推荐？', '②老城区特色街巷有哪些？', '③粤剧文化体验地点？', '④岭南建筑代表？'],
      shenzhen: ['①深圳本土美食有哪些？', '②前海片区特色景点？', '③深圳客家文化村落？', '④滨海步道推荐？'],
      zhuhai: ['①珠海情侣路怎么玩？', '②横琴有哪些亲子景点？', '③海岛游推荐（外伶仃/东澳）？', '④珠海海鲜美食去哪吃？'],
      foshan: ['①佛山祖庙游玩攻略？', '②顺德美食路线怎么走？', '③咏春/武术体验去哪？', '④岭南园林代表景点？'],
      huizhou: ['①惠州西湖一日游路线？', '②巽寮湾/双月湾怎么选？', '③客家文化体验地点？', '④惠州夜市美食推荐？'],
      dongguan: ['①东莞有哪些亲子乐园？', '②松山湖骑行路线？', '③东莞传统美食有哪些？', '④可园游玩亮点是什么？'],
      zhongshan: ['①孙中山故里游玩建议？', '②中山美食（石岐乳鸽）推荐？', '③中山骑楼街区有哪些？', '④周末适合去哪里踏青？'],
      jiangmen: ['①开平碉楼怎么规划路线？', '②赤坎古镇有什么好逛？', '③江门侨乡文化体验点？', '④江门特色小吃有哪些？'],
      zhaoqing: ['①七星岩游玩路线？', '②鼎湖山徒步建议？', '③肇庆裹蒸粽哪里正宗？', '④西江夜游值得吗？'],
      hong_kong: ['①香港地道茶餐厅推荐？', '②维港夜景最佳观赏点？', '③港式街头小吃路线？', '④一日游路线怎么安排？'],
      macau: ['①澳门葡挞/手信去哪买？', '②历史城区怎么逛？', '③澳门地道美食（猪扒包）推荐？', '④亲子玩法有哪些？']
    }
  },
  translate: {
    zhToYue: '普通话→粤语',
    yueToZh: '粤语→普通话',
    placeholder: '请输入要翻译的内容',
    clear: '清空',
    translate: '翻译',
    resultTitle: '翻译结果',
    history: '历史记录',
    emptyHistory: '暂无历史记录',
    warnInput: '请输入要翻译的内容',
    warnUserId: '用户ID未初始化',
    translating: '翻译中...',
    failed: '翻译失败，请稍后重试',
    savedFailed: '翻译成功，但保存失败',
    success: '翻译成功',
    failedRetry: '翻译失败，请重试',
    copySuccess: '复制成功',
    copyFailed: '复制失败',
    speaking: '开始朗读',
    noTts: '浏览器不支持语音朗读'
  },
  pron: {
    title: '粤音测试',
    start: '开始粤音测试',
    startTest: '开始测试',
    currentLevel: '当前定级',
    bestScore: '最高分',
    testCount: '测试次数',
    intro: {
      frameworkTitle: '分级测试框架',
      frameworkDesc: '4个等级对应不同能力要求，用户可自选或进行定级测试',
      designTitle: '专业题型设计',
      designDesc: '听力、词汇、语法、表达、文化常识5大维度全面测查',
      benchmarkTitle: '考级对标体系',
      benchmarkDesc: '测试结果清晰对应考级标准，提供专业指引'
    },
    history: {
      title: '历史测试报告',
      viewAll: '查看全部',
      scoreUnit: '分',
      minutesUnit: '分钟',
      completed: '已完成',
      inProgress: '进行中',
      empty: '暂无测试记录',
      emptyDesc: '开始您的第一次粤音测试吧！'
    },
    dialog: {
      chooseType: '请选择测试类型',
      startTitle: '开始粤音测试',
      typePlaceholder: '1. 定级测试（推荐新用户）\n2. Level 1 - 入门级\n3. Level 2 - 进阶级\n4. Level 3 - 中高级\n5. Level 4 - 专家级',
      chooseTypeByLevel: '选择{level}的测试类型',
      testTypeTitle: '测试类型',
      testTypePlaceholder: '1. 完整测试（推荐）\n2. 听力理解专项\n3. 词汇运用专项\n4. 语法辨析专项\n5. 口语表达专项\n6. 文化常识专项',
      placementTitle: '定级测试',
      placementDesc: '定级测试将包含各等级的典型题目，帮助您找到最适合的测试等级。预计用时10分钟。'
    },
    testType: {
      full: '完整测试',
      listening: '听力理解专项',
      vocabulary: '词汇运用专项',
      grammar: '语法辨析专项',
      speaking: '口语表达专项',
      culture: '文化常识专项'
    },
    desc: {
      full: '将进行{level}的完整测试，包含所有题型，预计用时{minutes}分钟。',
      listening: '专注测试听力理解能力，包含短对话和长音频题目。',
      vocabulary: '专注测试词汇运用能力，包含选词填空和词义匹配。',
      grammar: '专注测试语法辨析能力，包含语法纠错和句型转换。',
      speaking: '专注测试口语表达能力，包含命题表达和情景对话。',
      culture: '专注测试粤语文化常识，了解饮食、戏曲等文化背景。'
    }
  },
  news: {
    title: '旅游攻略',
    subtitle: '为你精选各地精品线路、必玩景点和出行贴士',
    searchPlaceholder: '搜索新闻标题或内容...',
    cityFilter: '城市筛选：',
    allCities: '全部城市',
    keyword: '关键词：',
    allKeywords: '全部',
    keywordOptions: {
      nature: '自然风光',
      travel: '旅游',
      attraction: '景点',
      ecology: '生态',
      park: '公园'
    },
    loading: '加载中...',
    refresh: '刷新',
    loadingNews: '正在加载新闻...',
    empty: '暂无新闻数据',
    retry: '重新加载',
    prev: '上一页',
    next: '下一页',
    page: '第 {current} / {total} 页'
  },
  newsDetail: {
    title: '旅游攻略详情',
    defaultAuthor: '小编',
    like: '点赞',
    liked: '已点赞',
    collect: '收藏',
    collected: '已收藏',
    share: '分享',
    viewOriginal: '查看原文',
    loading: '加载中...',
    copied: '链接已复制到剪贴板',
    copyFailedManual: '复制失败，请手动复制',
    time: {
      justNow: '刚刚',
      minutesAgo: '{m}分钟前',
      hoursAgo: '{h}小时前',
      daysAgo: '{d}天前'
    },
    number: {
      tenThousand: '万'
    }
  },
  attractions: {
    title: '热门景点',
    subtitle: '粤港澳大湾区 · 个性化行程定制',
    quotaRemaining: '今日还可生成 {remaining}/{limit} 次灵感',
    quotaExhausted: '今日灵感额度已用完，请明天再来',
    backHome: '返回首页',
    customizeTrip: '个性化定制行程',
    cityLabel: '想去的城市',
    citySelectAria: '选择城市',
    cityTip: '选择后可查看城市风景与定制行程',
    cityDescFallback: '探索城市特色，定制你的旅行路线',
    cityDesc: {
      jiangmen: '碉楼侨乡，海岛慢游',
      foshan: '岭南功夫，美食之都',
      zhaoqing: '山水名城，七星岩风光',
      guangzhou: '千年商都，烟火人间',
      shenzhen: '科技之城，滨海活力',
      zhongshan: '孙中山故里，惬意慢生活',
      dongguan: '潮玩之城，工业与文旅并行',
      huizhou: '山海相拥，温泉度假',
      zhuhai: '海滨花园，情侣路漫步',
      hong_kong: '城市天际线与多元文化',
      macau: '历史街区与葡风美食'
    },
    citySceneryAlt: '{city} 风景图',
    nearbyRecommend: '{city} 城市特色',
    featuresSub: '从本地风物与城市记忆出发，挑一处慢慢认识这里。',
    featuresLoading: '正在整理城市特色…',
    featureFallback: {
      kaipingDiaolou: {
        title: '开平碉楼',
        description: '集防卫与居住于一体的乡土建筑，世界文化遗产。'
      },
      jiangmenChenpi: {
        title: '江门陈皮',
        description: '百年陈皮百年香，国家地理标志产品，药食同源珍品。'
      },
      taishanHuangshanfan: {
        title: '台山黄鳝饭',
        description: '江门特色主食代表，米饭鲜香软糯，鳝肉嫩滑入味。'
      },
      chikanAncientTown: {
        title: '赤坎古镇',
        description: '骑楼连绵的百年古镇，侨乡文化的活化石。'
      },
      genericTitle: '{city} 城市特色',
      genericDescription: '更多本地特色地点正在整理中。'
    },
    scoreTitle: '{score} 分',
    priceLabel: '价格',
    priceUnit: '/单',
    maxPeopleLabel: '可同行',
    peopleUnit: '人',
    scoreUnit: '分',
    book: '预约',
    viewDetail: '查看详情',

    booking: {
      title: '预约导游服务',
      close: '关闭',
      myBookings: '查看我的预约',
      date: '预约日期',
      slot: '出发时段',
      slotAm: '上午 08:00-12:00',
      slotPm: '下午 12:00-18:00',
      slotAllDay: '全天 09:00-18:00',
      people: '出行人数',
      peopleTip: '最多 {max} 人',
      name: '联系人',
      namePlaceholder: '请输入联系人姓名',
      phone: '联系电话',
      phonePlaceholder: '请输入 11 位手机号',
      remark: '备注',
      remarkPlaceholder: '如有特殊需求请在此说明（选填）',
      estTotal: '预估费用',
      submit: '提交预约',
      submitting: '提交中…',
      cancel: '取消',
      success: '预约成功，可在「个人中心 - 我的预约」中查看',
      fail: '预约提交失败，请稍后再试',
      serviceMissing: '预约服务暂时不可用（后端可能未重启到最新版本），请稍后再试',
      errDate: '请选择预约日期',
      errPastDate: '预约日期不能早于今天',
      errPhone: '请输入正确的 11 位手机号'
    },

    guideService: {
      title1: '{city} 经典城市一日导览',
      title2: '{city} 美食探店 + 地标打卡',
      title3: '{city} 人文历史深度讲解',
      title4: '{city} 亲子轻松半日游'
    },

    vip: {
      month: '/ 1个月',
      quarter: '/ 3个月',
      year: '/ 12个月',
      discount87: '8.7折',
      discount71: '7.1折',
      recommend: '推荐',
      origin45: '原价￥45',
      origin180: '原价￥180',
      unlock: '开通会员解锁'
    },

    planTitle: '{city} · 粤游行程建议',
    planSubtitle: '已根据你的偏好生成 {count} 天行程',
    backEdit: '返回修改',
    generatingTitle: '正在生成你的粤游灵感单',
    generatingSub: '请稍候，我们正在根据你的偏好整理城市玩法…',
    generated: '行程已生成',
    planCardTitle: '灵感方案 {index}',
    dayLabel: '第 {day} 天',
    warningsTitle: '温馨提示',
    moodTitle: '适合氛围',
    period: {
      morning: '上午',
      lunch: '午餐',
      afternoon: '午后',
      evening: '傍晚'
    },
    foodKeywords: '本地味道',
    cantoneseTask: {
      title: '粤地文化体验',
      scene: '场景',
      phrase: '学会这一句',
      meaning: '意思'
    },
    tipsTitle: '出行提示',
    noPlans: '暂未生成可用的灵感方案',
    loginRequired: '请先登录后生成粤游灵感',
    regionNotFound: '未找到当前城市的地区信息，请稍后重试',
    generateFailed: '灵感生成失败，请稍后重试',
    kv: {
      start: '起点',
      end: '终点',
      transport: '交通工具',
      meals: '是否含餐'
    },
    mealsIncluded: '含餐',
    mealsNotIncluded: '不含餐',
    sub: {
      spots: '途径景点 / 停留时间',
      restaurants: '餐厅推荐',
      highlights: '行程亮点',
      notes: '注意事项'
    },
    spot: {
      ticket: '门票',
      reservation: '预约'
    },
    need: '需要',
    noNeed: '不需要',
    meal: {
      main: '正餐',
      light: '简餐'
    },

    customPlanTitle: '{city} · 个性化粤游灵感',
    customPlanSubtitle: '回答几个问题，我们将为你生成城市玩法灵感',
    stepTitle: '问题 {step} / {total}',
    stepSub: '填写完成后点击“下一个”继续',
    stepNav: {
      s1: '出行时间',
      s2: '旅行类型',
      s3: '兴趣选择',
      s4: '偏好设置'
    },
    summary: {
      time: '时间',
      type: '类型',
      interest: '兴趣',
      monthUnit: '月',
      dayUnit: '天'
    },
    back: '返回',
    next: '下一个',
    generating: '生成中...',
    generate: '生成灵感',
    yes: '是的',
    no: '不',
    selectedInterests: '已选兴趣',
    generation: {
      organizing: '正在整理你的偏好…',
      composing: '正在把偏好和城市特色组合起来…',
      checking: '正在检查方案内容…',
      keepOpen: '通常需要几秒，请不要关闭页面'
    },

    step1: {
      title: '出行时间',
      startDate: '开始日期',
      endDate: '结束日期',
      unknownDate: '不清楚具体日期',
      month: '选择月份',
      monthAria: '选择月份',
      monthOption: '{m} 月',
      days: '出行天数',
      backToDate: '返回输入具体日期'
    },
    step2: {
      title: '旅行类型',
      withKids: '你带孩子旅行吗？',
      withPets: '你是带宠物旅行吗？'
    },
    travelTypes: {
      solo: '独自旅行',
      partner: '搭档旅行',
      friends: '朋友旅行',
      family: '家庭旅行'
    },
    step3: {
      title: '告诉我们你感兴趣的是什么',
      desc: '选择所有适用的部分。',
      other: '+ 其他'
    },
    interestTags: {
      spots: '景点',
      food: '美食',
      teahouse: '茶馆',
      heritage: '历史遗址',
      museum: '博物馆',
      culture: '文化',
      tech: '科技',
      drama: '戏剧',
      nature: '自然景观',
      shopping: '购物',
      folk: '民俗'
    },
    step4: {
      title: '补充偏好',
      climate: '偏好气候',
      food: '餐饮偏好',
      scenery: '景观偏好',
      activity: '活动偏好',
      env: '环境偏好'
    },
    climate: {
      warm_humid: '温暖湿润',
      cool_dry: '凉爽干燥',
      four_seasons: '四季分明',
      no_preference: '无偏好'
    },
    food: {
      chinese: '中餐',
      western: '西餐',
      no_preference: '无偏好'
    },
    scenery: {
      lake: '湖景',
      mountain: '山景',
      both: '都喜欢'
    },
    activity: {
      exciting: '刺激运动',
      relaxing: '舒缓运动',
      no_preference: '无偏好'
    },
    env: {
      quiet: '安静',
      lively: '热闹',
      moderate: '适中'
    },

    customTag: {
      title: '自定义兴趣标签',
      placeholder: '例如：摄影、夜景、亲子乐园',
      add: '添加'
    },
    otherRecommend: '其他相关推荐',
    placeholder: {
      title: '未找到导游服务信息',
      text: '请返回首页重新选择服务。'
    },
    guide: {
      mainAlt: '{city} 导游详情主图',
      subAlt: '{city} 导游详情副图 {index}',
      anchor: {
        overview: '概述',
        detail: '详情',
        comments: '评论'
      },
      k: {
        route: '路线',
        service: '服务内容',
        notice: '注意事项',
        refund: '退款规则',
        people: '适用人群',
        maxPeople: '可用人数',
        duration: '服务时长范围',
        addon: '增值服务'
      },
      avg: '总体平均分',
      dist: {
        good: '好评（≥4 星）',
        mid: '中评（2-3 星）',
        bad: '差评（≤1 星）'
      }
    },
    guideText: {
      food: '{city} 拥有浓厚的市井烟火与多元餐饮文化。',
      culture: '{city} 的城市脉络清晰，历史遗存与现代生活相互交织。',
      family: '{city} 兼具休闲与教育资源，适合家庭轻松出行。',
      default: '{city} 地区特色鲜明，兼具历史文化与城市活力。'
    },
    guideInfo: {
      route: '{city} 核心地标 → 特色街区 → 代表性景点',
      service: '行程讲解、路线规划、拍照打卡建议、交通换乘协助',
      notice: '建议穿着舒适鞋服；夏季注意防晒；热门景点建议提前预约',
      refund: '出行前 7 天退款免手续费，3-7 天扣 30%，3 天内扣 50%',
      people: '独自/情侣/朋友/家庭均适用',
      duration: '3-6 小时（可选半日/一日）',
      addon: '可选讲解增强、接送服务、专属摄影'
    },
    guideComments: {
      sampleUser: '小雨',
      sampleTime: '2025年9月 · 朋友们',
      sampleText: '{city} 行程体验很棒！',
      user2: '阿琳',
      time2: '2025年10月 · 家人',
      text2: '{city} 导游讲解很细致，路线安排合理，拍照点也很出片！',
      user3: '小泽',
      time3: '2025年11月 · 情侣',
      text3: '{city} 行程很舒服，服务热情，整体体验不错，值得推荐。'
    },
    mockPlans: {
      transport: {
        metroWalk: '地铁 + 步行',
        taxiWalk: '打车/网约车 + 步行'
      },
      restaurant: {
        localMain: '本地老字号正餐店（示例）',
        popularLight: '人气茶点/简餐（示例）',
        signatureMain: '招牌菜餐厅（示例）',
        trendingLight: '网红小吃集合（示例）'
      },
      stay: {
        h1_5: '1.5 小时',
        h2: '2 小时',
        h2_3: '2-3 小时'
      },
      spot: {
        a: '城市地标 A',
        b: '文化街区 B',
        c: '博物馆/展馆 C',
        d: '美食街 D',
        e: '购物中心 E'
      },
      p1: {
        title: '{city} 城市精华 1 日',
        start: '{city} 市中心',
        end: '{city} 夜景地标',
        highlights: '节奏舒适、动线顺、兼顾人文与美食',
        notes: '建议提前查看开放时间；节假日人流较大建议错峰出行'
      },
      p2: {
        title: '{city} 美食 + 购物半日',
        start: '{city} 美食街',
        end: '{city} 商圈',
        highlights: '适合朋友/情侣，边逛边吃，轻松不累',
        notes: '部分热门店需排队；注意保管随身物品'
      }
    },
    gallery: {
      title: '图库预览',
      close: '关闭',
      loading: '加载中...',
      empty: '暂无图片',
      prev: '上一页',
      next: '下一页'
    },
    validation: {
      fillDateOrMonth: '请填写开始日期与结束日期，或选择“不清楚具体日期”。',
      startNotBeforeToday: '开始日期不能早于今天。',
      endNotBeforeStart: '结束日期不能早于开始日期。',
      endNotBeyond7: '一次建议最多规划30天，可分段生成。',
      monthRange: '请选择 1-12 月。',
      daysPositive: '出行天数需在 1-30 天之间。',
      chooseTravelType: '请选择旅行类型。',
      chooseAtLeastOneTag: '请至少选择 1 个兴趣标签。'
    }
  },
  personal: {
    title: '个人中心',
    subtitle: '统一管理你的点赞、收藏与景点预约',
    hello: '你好，{name}',
    guest: '旅行者',
    tabs: {
      likes: '点赞',
      collects: '收藏',
      bookings: '我的预约',
      settings: '设置'
    },
    stats: {
      likes: '文章点赞',
      collects: '文章收藏',
      bookings: '景点预约'
    },
    recentInspiration: {
      title: '最近灵感',
      localOnly: '仅保存在本设备，不会跨设备同步',
      collectEntry: '我的收藏',
      planCount: '{count} 套方案',
      goExplore: '去探索',
      empty: '这台设备还没有生成记录',
      emptyHint: '去热门景点完成一次个性定制，结果会保存在这里。',
      untitled: '粤游灵感方案'
    },
    loading: '加载中…',
    goNews: '去旅游攻略看看',
    goAttractions: '去热门景点预约',
    editProfile: '编辑资料',
    avatarLabel: '头像',
    changeAvatar: '更换头像',
    nicknameLabel: '昵称',
    nicknamePlaceholder: '请输入昵称',
    saving: '保存中…',
    saveProfile: '保存',
    profileSaved: '个人资料已更新',
    profileSaveFailed: '保存失败，请稍后再试',
    avatarTooLarge: '头像图片不能超过 5MB',
    uploadFailed: '头像上传失败，请稍后再试',
    openArticle: '查看文章',
    emptyLikes: '你还没有点赞任何文章',
    emptyCollects: '你还没有收藏任何文章',
    emptyBookings: '你还没有任何景点预约',
    emptyBookingsActive: '当前没有进行中的预约',
    emptyBookingsCompleted: '暂无已完成的预约',
    emptyBookingsCanceled: '暂无已取消的预约',
    bookingFilter: {
      all: '全部',
      active: '进行中'
    },
    cancel: '取消预约',
    cancelConfirm: '确定要取消这条预约吗？',
    cancelSuccess: '预约已取消',
    cancelFailed: '预约取消失败，请稍后再试',
    fields: {
      bookingNo: '预约单号',
      date: '预约日期',
      slot: '时段',
      people: '出行人数',
      peopleUnit: '人',
      contact: '联系人',
      phone: '联系电话',
      total: '预估费用',
      remark: '备注',
      createdAt: '下单时间',
      source: '来源',
      city: '城市'
    },
    slot: {
      am: '上午',
      pm: '下午',
      allday: '全天'
    },
    status: {
      pending: '待确认',
      confirmed: '已确认',
      canceled: '已取消',
      completed: '已完成'
    },
    settings: {
      account: '账号与安全',
      accountDesc: '用户名、邮箱与登录密码',
      notifications: '消息通知',
      notificationsDesc: '接收行程提醒与活动通知',
      privacy: '隐私政策',
      privacyDesc: '了解我们如何收集与使用你的数据',
      agreement: '用户协议',
      agreementDesc: '使用服务前需遵守的条款说明',
      language: '语言切换',
      languageDesc: '简体中文 / English',
      cache: '清除缓存',
      cacheDesc: '清理本地临时数据（不会退出登录）',
      cacheCleared: '本地缓存已清除',
      about: '关于粤音',
      aboutDesc: '粤港澳大湾区语言文化与旅游助手',
      version: '版本号',
      logout: '退出登录',
      logoutConfirm: '确定要退出登录吗？',
      dialogTitle: '温馨提示',
      dialogOk: '确定',
      dialogCancel: '取消',
      contentBody: '这里是《{type}》的说明内容。你可以在此查看完整的条款文本，了解我们使用你的数据的方式、你的权利以及如何联系我们。',
      demoNote: '该示例条款仅用于演示，正式文本请由运营同学替换为真实内容。'
    }
  },
  learning: {
    levelStage: '第{stage}阶段, 第{part}部分',
    start: '开始',
    currentLevel: {
      title: '在商场买衣服',
      desc: '学习购物相关的粤语表达'
    },
    level1: { title: '宝箱奖励' },
    level2: { title: '基础对话' },
    level3: { title: '文化故事' },
    level4: { title: '进阶练习' },
    level5: { title: '挑战模式' },
    level6: { title: '高级课程' },
    msg: {
      startLearning: '开始学习！',
      needPrerequisite: '需要完成前置关卡',
      rewardClaimed: '奖励已领取！',
      heartsNotEnough: '心数不足，请等待恢复',
      pageInProgress: {
        lesson: '课程页面开发中',
        story: '故事页面开发中',
        challenge: '挑战页面开发中'
      }
    },
    treasure: {
      title: '宝箱奖励',
      content: '恭喜获得：\n• 50积分\n• 5颗宝石\n• 新头像框',
      claim: '领取'
    },
    challenge: {
      title: '挑战模式',
      confirmContent: '挑战模式需要消耗2颗心，确定开始吗？'
    }
  },
  mine: {
    tapToLogin: '点击登录',
    userId: 'ID',
    notLoggedIn: '未登录',
    menu: {
      studyHistory: '学习记录'
    },
    msg: {
      featureInProgress: '{feature}功能开发中'
    }
  },
  home: {
    bgAlt: '首页背景'
  },
  regionExplore: {
    mapAlt: '地图背景'
  },
  cities: {
    zhaoqing: '肇庆',
    guangzhou: '广州',
    foshan: '佛山',
    dongguan: '东莞',
    shenzhen: '深圳',
    jiangmen: '江门',
    huizhou: '惠州',
    zhuhai: '珠海',
    hong_kong: '香港',
    macau: '澳门',
    zhongshan: '中山'
  },
  study: {
    items: {
      toneNatural: '语调自然度',
      pronAccuracy: '语音准确度',
      fluency: '流利度',
      errors: '错误发音'
    },
    countUnit: '{n}处',
    viewMore: '点击查看更多详情页面'
  },
  regionDetail: {
    intro: '中国侨都，岭南儒域核心，拥有2000多年文明史，是粤港澳大湾区的侨务、经贸文旅和文化交流中心。',
    ipAlt: '国风卡通女孩',
    features: '地区特色',
    goods: '周边好物',
    heroSubtitle: '粤语文化之旅 · 从这里出发',
    chipDialect: '粤语方言',
    chipFood: '地道美食',
    chipCulture: '岭南文化',
    panelFooter: 'YUEYIN · 岭南文化数字馆',
    emptyGoods: '该分类暂无内容，看看其他分类吧',
    categories: {
      souvenir: '特色手信',
      craft: '工艺小物',
      cultural: '文创产品',
      landmarks: '热门景点',
      activities: '特色活动'
    },
    featureImages: {
      1: {
        name: '开平碉楼',
        desc: '集防卫与居住于一体的乡土建筑,世界文化遗产'
      },
      2: {
        name: '开平碉楼',
        desc: '集防卫与居住于一体的乡土建筑,世界文化遗产'
      }
    },
    products: {
      souvenir: {
        1: '陈皮饼',
        2: '陈皮茶',
        3: '小青桔'
      },
      craft: {
        1: '工艺小物1',
        2: '工艺小物2',
        3: '工艺小物3'
      },
      cultural: {
        1: '文创产品1',
        2: '文创产品2',
        3: '文创产品3'
      }
    }
  }
}
