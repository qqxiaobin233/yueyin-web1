<template>
  <div class="gbaa-page">
    <div class="page-head">
      <div class="head-left">
        <div class="head-title">{{ t('attractions.title') }}</div>
        <div class="head-subtitle">{{ t('attractions.subtitle') }}</div>
      </div>
      <div class="head-right">
        <button v-if="currentView !== 'home'" class="ghost-btn" type="button" @click="goHome">{{ t('attractions.backHome') }}</button>
        <button v-if="currentView === 'home'" class="primary-btn" type="button" @click="goPlan">{{ t('attractions.customizeTrip') }}</button>
      </div>
    </div>

    <!-- 首页：城市选择 + 展示区 + 导游服务推荐 -->
    <section v-if="currentView === 'home'" class="section">
      <div class="city-selector">
        <div class="selector-label">{{ t('attractions.cityLabel') }}</div>
        <div class="selector-control">
          <select v-model="selectedCity" class="city-select" :aria-label="t('attractions.citySelectAria')">
            <option v-for="c in cityOptions" :key="c" :value="c">{{ displayCity(c) }}</option>
          </select>
          <div class="selector-tip">{{ t('attractions.cityTip') }}</div>
        </div>
      </div>

      <div class="hero">
        <div class="hero-left">
          <img class="hero-img" :src="getCitySceneryImg(selectedCity)" :alt="t('attractions.citySceneryAlt', { city: displayCity(selectedCity) })" loading="lazy" />
        </div>
        <div class="hero-right">
          <div class="city-title-row">
            <img class="map-icon" :src="mapIcon" alt="map icon" @error="onMapIconError" />
            <div class="city-title">{{ displayCity(selectedCity) }}</div>
          </div>
          <div class="city-desc">{{ getCityShortDesc(selectedCity) }}</div>
        </div>
      </div>

      <div class="section-block feature-section">
        <div class="feature-section-head">
          <div>
            <div class="block-title">{{ t('attractions.nearbyRecommend', { city: displayCity(selectedCity) }) }}</div>
            <div class="block-subtitle">{{ t('attractions.featuresSub', { city: displayCity(selectedCity) }) }}</div>
          </div>
        </div>

        <div v-if="regionFeaturesLoading" class="feature-status" aria-busy="true">
          {{ t('attractions.featuresLoading') }}
        </div>

        <div v-else class="feature-grid">
          <article v-for="feature in regionFeatures" :key="feature.id" class="feature-card">
            <div class="feature-thumb">
              <img
                v-if="feature.image"
                class="feature-img"
                :src="feature.image"
                :alt="feature.title"
                loading="lazy"
                @error="onFeatureImageError(feature, $event)"
              />
              <span v-else class="feature-mark" aria-hidden="true">{{ feature.title.slice(0, 1) }}</span>
            </div>
            <div class="feature-copy">
              <div class="feature-title">{{ feature.title }}</div>
              <div class="feature-desc">{{ feature.description }}</div>
            </div>
          </article>
        </div>
      </div>
    </section>

    <!-- 行程方案结果页（生成后跳转展示） -->
    <section v-else-if="currentView === 'plan-result'" class="section">
      <div class="plan-wrap">
        <div class="plan-title">{{ t('attractions.planTitle', { city: displayCity(selectedCity) }) }}</div>
        <div class="plan-subtitle">{{ t('attractions.planSubtitle', { count: activeDayCount || itineraryPlans.length }) }}</div>

        <div class="step-actions">
          <button class="ghost-btn" type="button" @click="backToPlan">{{ t('attractions.backEdit') }}</button>
        </div>

        <div v-if="isGenerating" class="loading">
          <div class="loading-title">{{ t('attractions.generatingTitle') }}</div>
          <div class="loading-sub">{{ t('attractions.generatingSub') }}</div>
        </div>

        <div v-else class="result-wrap">
          <div class="result-title">{{ t('attractions.generated') }}</div>

          <div v-if="planWarnings.length" class="plan-warning" role="status">
            <div class="plan-warning-title">{{ t('attractions.warningsTitle') }}</div>
            <div v-for="(warning, wi) in planWarnings" :key="wi" class="plan-warning-text">{{ warning }}</div>
          </div>

          <div v-if="!itineraryPlans.length" class="plan-empty">{{ t('attractions.noPlans') }}</div>

          <div v-else class="plan-list">
            <div v-if="primaryPlan" class="plan-card">
              <div class="plan-card-title">
                <span>{{ formatPlanTitle(primaryPlan.title) || t('attractions.planCardTitle', { index: 1 }) }}</span>
              </div>
              <div class="plan-card-body">
                <div v-if="primaryPlan.summary" class="plan-summary">{{ primaryPlan.summary }}</div>

                <div v-if="Array.isArray(primaryPlan.mood) && primaryPlan.mood.length" class="plan-mood">
                  <span class="plan-meta-label">{{ t('attractions.moodTitle') }}</span>
                  <span v-for="(item, mi) in primaryPlan.mood" :key="mi" class="plan-mood-chip">{{ item }}</span>
                </div>

                <div v-if="primaryPlanDays.length > 1" class="day-tabs" role="tablist" aria-label="行程日期">
                  <button
                    v-for="(day, di) in primaryPlanDays"
                    :key="day.dayNumber || di"
                    class="day-tab"
                    :class="{ active: activeDayIndex === di }"
                    type="button"
                    role="tab"
                    :aria-selected="activeDayIndex === di"
                    @click="activeDayIndex = di"
                  >
                    <span>{{ day.date || t('attractions.dayLabel', { day: day.dayNumber || di + 1 }) }}</span>
                    <small>{{ t('attractions.dayLabel', { day: day.dayNumber || di + 1 }) }}</small>
                  </button>
                </div>

                <div v-if="activeDay" class="day-panel">
                  <div class="day-panel-head">
                    <div>
                      <div class="day-panel-date">{{ activeDay.date || t('attractions.dayLabel', { day: activeDay.dayNumber }) }}</div>
                      <div class="day-panel-theme">{{ activeDay.theme }}</div>
                    </div>
                    <span v-if="activeDay.summary" class="day-panel-summary">{{ activeDay.summary }}</span>
                  </div>
                </div>

                <div
                  v-for="(block, bi) in displayBlocks"
                  :key="`${activeDayIndex}-${bi}`"
                  class="plan-subblock"
                >
                  <div class="block-heading">
                    <span class="block-period">{{ t(`attractions.period.${block.period}`) }}</span>
                    <span class="subblock-title">{{ formatBlockTheme(block.theme, block.period) }}</span>
                  </div>
                  <div v-if="block.advice" class="subblock-text">{{ block.advice }}</div>

                  <div v-if="Array.isArray(block.pois) && block.pois.length" class="inspiration-poi-list">
                    <div
                      v-for="poi in block.pois"
                      :key="poi.id"
                      class="inspiration-poi"
                      :class="{ 'has-image': Boolean(poi.image) }"
                    >
                      <img
                        v-if="poi.image"
                        class="inspiration-poi-img"
                        :src="poi.image"
                        :alt="poi.title"
                        loading="lazy"
                        @error="onPoiImageError(poi, $event)"
                      />
                      <div class="inspiration-poi-main">
                        <div class="inspiration-poi-title">{{ poi.title }}</div>
                        <div v-if="poi.description" class="inspiration-poi-desc">{{ poi.description }}</div>
                      </div>
                    </div>
                  </div>

                  <div v-if="Array.isArray(block.foodKeywords) && block.foodKeywords.length" class="keyword-row">
                    <span class="keyword-label">{{ t('attractions.foodKeywords') }}</span>
                    <span v-for="(keyword, ki) in block.foodKeywords" :key="ki" class="keyword-chip">{{ keyword }}</span>
                  </div>
                </div>

                <div v-if="primaryPlan.cantoneseTask" class="cantonese-task">
                  <div class="cantonese-task-title">{{ t('attractions.cantoneseTask.title') }}</div>
                  <div class="cantonese-task-row">
                    <span class="cantonese-task-label">{{ t('attractions.cantoneseTask.scene') }}</span>
                    <span>{{ primaryPlan.cantoneseTask.scene }}</span>
                  </div>
                  <div class="cantonese-task-row">
                    <span class="cantonese-task-label">{{ t('attractions.cantoneseTask.phrase') }}</span>
                    <strong class="cantonese-task-phrase">{{ primaryPlan.cantoneseTask.phrase }}</strong>
                  </div>
                  <div class="cantonese-task-row">
                    <span class="cantonese-task-label">{{ t('attractions.cantoneseTask.meaning') }}</span>
                    <span>{{ primaryPlan.cantoneseTask.meaning }}</span>
                  </div>
                </div>

                <div v-if="Array.isArray(primaryPlan.tips) && primaryPlan.tips.length" class="plan-subblock">
                  <div class="subblock-title">{{ t('attractions.tipsTitle') }}</div>
                  <ul class="plan-tips">
                    <li v-for="(tip, ti) in primaryPlan.tips" :key="ti">{{ tip }}</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 个性化定制行程页面 -->
    <section v-else-if="currentView === 'plan'" class="section">
      <div class="plan-shell">
        <!-- Hero：城市封面 + 标题 -->
        <div class="plan-hero">
          <img class="plan-hero-img" :src="getCitySceneryImg(selectedCity)" alt="" />
          <div class="plan-hero-mask"></div>
          <div class="plan-hero-content">
            <div class="plan-hero-badge">🎯 {{ t('attractions.customPlanTitle', { city: displayCity(selectedCity) }) }}</div>
            <div class="plan-hero-sub">{{ t('attractions.customPlanSubtitle') }}</div>
            <div v-if="planSummary.length" class="plan-hero-chips">
              <span v-for="(s, i) in planSummary" :key="i" class="plan-chip">
                <span class="plan-chip-k">{{ s.k }}</span>{{ s.v }}
              </span>
            </div>
          </div>
        </div>

        <div v-if="toastMsg" class="toast">{{ toastMsg }}</div>

        <div class="plan-body">
          <!-- 左侧步骤轨 -->
          <aside class="plan-rail">
            <template v-for="s in planTotalSteps" :key="s">
              <div
                class="rail-node"
                :class="{ active: planStep === s, done: planStep > s, clickable: !isGenerating && s < planStep }"
                @click="goToStep(s)"
              >
                <div class="rail-dot">{{ planStep > s ? '✓' : s }}</div>
                <div class="rail-label">{{ t(`attractions.stepNav.s${s}`) }}</div>
              </div>
              <div v-if="s < planTotalSteps" class="rail-line" :class="{ filled: planStep > s }"></div>
            </template>
          </aside>

          <!-- 右侧内容卡 -->
          <div class="plan-main">
            <div class="plan-stage-card">
              <div class="stage-heading">
                <div class="stage-step">{{ t('attractions.stepTitle', { step: planStep, total: planTotalSteps }) }}</div>
                <div class="stage-name">{{ t(`attractions.stepNav.s${planStep}`) }}</div>
              </div>
              <div
                class="plan-progress-track"
                role="progressbar"
                :aria-label="t(`attractions.stepNav.s${planStep}`)"
                aria-valuemin="1"
                :aria-valuemax="planTotalSteps"
                :aria-valuenow="planStep"
              >
                <div class="plan-progress-fill" :style="{ width: `${(planStep / planTotalSteps) * 100}%` }"></div>
              </div>

              <template v-if="!isGenerating">
            <!-- Step 1：出行时间（具体日期 vs 月份+天数 二选一） -->
            <div v-if="planStep === 1" class="qa-block">
              <div class="qa-title">{{ t('attractions.step1.title') }}</div>
              <div
                v-if="inspirationQuota"
                class="inspiration-quota"
                :class="{ exhausted: inspirationQuotaExhausted }"
              >
                <span>{{ t('attractions.quotaRemaining', {
                  remaining: inspirationQuota.inspirationRemaining,
                  limit: inspirationQuota.inspirationLimit
                }) }}</span>
                <span v-if="inspirationQuotaExhausted">{{ t('attractions.quotaExhausted') }}</span>
              </div>

              <div v-if="timeAnswerMode !== 'month'" class="qa-content">
                <div class="field-row">
                  <div class="field">
                    <div class="field-label">{{ t('attractions.step1.startDate') }}</div>
                    <input v-model="dateRange.start" class="input" type="date" :min="todayStr" @change="onStartDateChanged" />
                  </div>
                  <div class="field">
                    <div class="field-label">{{ t('attractions.step1.endDate') }}</div>
                    <input
                      v-model="dateRange.end"
                      class="input"
                      type="date"
                      :min="dateRangeEndMin"
                      :max="dateRangeEndMax"
                      @change="onDateRangeChanged"
                    />
                  </div>
                </div>
                <button class="link-btn" type="button" @click="switchToMonthMode">{{ t('attractions.step1.unknownDate') }}</button>
              </div>

              <div v-else class="qa-content">
                <div class="field-stack">
                  <div class="field">
                    <div class="field-label">{{ t('attractions.step1.month') }}</div>
                    <select v-model.number="monthPlan.month" class="input" :aria-label="t('attractions.step1.monthAria')">
                      <option v-for="m in 12" :key="m" :value="m">{{ t('attractions.step1.monthOption', { m }) }}</option>
                    </select>
                  </div>
                  <div class="field">
                    <div class="field-label">{{ t('attractions.step1.days') }}</div>
                    <div class="stepper">
                      <button class="stepper-btn" type="button" @click="decDays">-</button>
                      <input v-model.number="monthPlan.days" class="stepper-input" type="number" min="0" inputmode="numeric" @change="normalizeDays" />
                      <button class="stepper-btn" type="button" @click="incDays">+</button>
                    </div>
                  </div>
                </div>
                <button class="ghost-btn" type="button" @click="switchToDateMode">{{ t('attractions.step1.backToDate') }}</button>
              </div>
            </div>

            <!-- Step 2：旅行类型 -->
            <div v-else-if="planStep === 2" class="qa-block">
              <div class="qa-title">{{ t('attractions.step2.title') }}</div>
              <div class="travel-grid">
                <button
                  v-for="tKey in travelTypes"
                  :key="tKey"
                  class="travel-card"
                  type="button"
                  :class="{ active: travelType === tKey }"
                  @click="travelType = tKey"
                >
                  <span class="travel-icon" aria-hidden="true" v-html="travelTypeIcons[tKey]"></span>
                  <span class="travel-text">{{ t(`attractions.travelTypes.${tKey}`) }}</span>
                  <span v-if="travelType === tKey" class="travel-check">✓</span>
                </button>
              </div>
              <div class="extra-yn">
                <div class="yn-item">
                  <div class="yn-label">{{ t('attractions.step2.withKids') }}</div>
                  <div class="yn-options">
                    <button class="yn-btn" type="button" :class="{ active: withKids === true }" @click="withKids = true">{{ t('attractions.yes') }}</button>
                    <button class="yn-btn" type="button" :class="{ active: withKids === false }" @click="withKids = false">{{ t('attractions.no') }}</button>
                  </div>
                </div>
                <div class="yn-item">
                  <div class="yn-label">{{ t('attractions.step2.withPets') }}</div>
                  <div class="yn-options">
                    <button class="yn-btn" type="button" :class="{ active: withPets === true }" @click="withPets = true">{{ t('attractions.yes') }}</button>
                    <button class="yn-btn" type="button" :class="{ active: withPets === false }" @click="withPets = false">{{ t('attractions.no') }}</button>
                  </div>
                </div>
              </div>
            </div>

            <div v-else-if="planStep === 3" class="qa-block">
              <div class="qa-title">{{ t('attractions.step3.title') }}</div>
              <div class="qa-desc">{{ t('attractions.step3.desc') }}</div>
              <div class="tag-grid">
                <button
                  v-for="tagKey in interestTags"
                  :key="tagKey"
                  class="pill"
                  type="button"
                  :class="{ active: selectedTags.includes(tagKey) }"
                  @click="toggleTag(tagKey)"
                >
                  {{ t(`attractions.interestTags.${tagKey}`) }}
                </button>
                <button class="pill other" type="button" @click="openCustomTag">{{ t('attractions.step3.other') }}</button>
                <button
                  v-for="tag in customTags"
                  :key="`custom-${tag}`"
                  class="pill"
                  type="button"
                  :class="{ active: selectedTags.includes(tag) }"
                  @click="toggleTag(tag)"
                >
                  {{ tag }}
                </button>
              </div>
            </div>

            <!-- Step 4：偏好设置 + 生成 -->
            <div v-else class="qa-block">
              <div class="qa-title">{{ t('attractions.step4.title') }}</div>
              <div class="pref-grid">
                <div class="pref-item">
                  <div class="pref-label">{{ t('attractions.step4.climate') }}</div>
                  <div class="option-grid small">
                    <button v-for="o in climateOptions" :key="o" class="option" type="button" :class="{ active: climatePref === o }" @click="climatePref = o">{{ t(`attractions.climate.${o}`) }}</button>
                  </div>
                </div>
                <div class="pref-item">
                  <div class="pref-label">{{ t('attractions.step4.food') }}</div>
                  <div class="option-grid small">
                    <button v-for="o in foodOptions" :key="o" class="option" type="button" :class="{ active: foodPref === o }" @click="foodPref = o">{{ t(`attractions.food.${o}`) }}</button>
                  </div>
                </div>
                <div class="pref-item">
                  <div class="pref-label">{{ t('attractions.step4.scenery') }}</div>
                  <div class="option-grid small">
                    <button v-for="o in sceneryOptions" :key="o" class="option" type="button" :class="{ active: sceneryPref === o }" @click="sceneryPref = o">{{ t(`attractions.scenery.${o}`) }}</button>
                  </div>
                </div>
                <div class="pref-item">
                  <div class="pref-label">{{ t('attractions.step4.activity') }}</div>
                  <div class="option-grid small">
                    <button v-for="o in activityOptions" :key="o" class="option" type="button" :class="{ active: activityPref === o }" @click="activityPref = o">{{ t(`attractions.activity.${o}`) }}</button>
                  </div>
                </div>
                <div class="pref-item">
                  <div class="pref-label">{{ t('attractions.step4.env') }}</div>
                  <div class="option-grid small">
                    <button v-for="o in envOptions" :key="o" class="option" type="button" :class="{ active: envPref === o }" @click="envPref = o">{{ t(`attractions.env.${o}`) }}</button>
                  </div>
                </div>
              </div>

              <div v-if="selectedTags.length" class="small-note">{{ t('attractions.selectedInterests') }}：{{ selectedTagLabels.join('、') }}</div>
            </div>
              </template>

              <div v-else class="generation-panel" role="status" aria-live="polite">
                <div class="generation-spinner" aria-hidden="true"></div>
                <div class="generation-copy">
                  <div class="generation-title">{{ generationMessages[generationMessageIndex] }}</div>
                  <div class="generation-sub">{{ t('attractions.generation.keepOpen') }}</div>
                </div>
                <div class="generation-steps" aria-hidden="true">
                  <span
                    v-for="(_, index) in generationMessages"
                    :key="index"
                    class="generation-step"
                    :class="{ active: index <= generationMessageIndex }"
                  ></span>
                </div>
              </div>

              <div v-if="formError" class="plan-error" role="alert">{{ formError }}</div>

              <div class="step-actions">
                <button class="ghost-btn" type="button" :disabled="isGenerating || planStep === 1" @click="prevStep">{{ t('attractions.back') }}</button>
                <button
                  v-if="planStep < planTotalSteps"
                  class="primary-btn big"
                  type="button"
                  @click="nextStep"
                >
                  {{ t('attractions.next') }} →
                </button>
                <button
                  v-else
                  class="primary-btn big"
                  type="button"
                  :disabled="isGenerating || inspirationQuotaExhausted"
                  :aria-busy="isGenerating"
                  @click="onGenerate"
                >
                  {{ isGenerating
                    ? t('attractions.generating')
                    : inspirationQuotaExhausted
                      ? t('attractions.quotaExhausted')
                      : `✨ ${t('attractions.generate')}` }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 自定义标签弹窗 -->
      <div v-if="showTagModal" class="modal-mask" @click.self="closeCustomTag">
        <div class="modal">
          <div class="modal-title">{{ t('attractions.customTag.title') }}</div>
          <input v-model.trim="customTagInput" class="input" :placeholder="t('attractions.customTag.placeholder')" />
          <div class="modal-actions">
            <button class="ghost-btn" type="button" @click="closeCustomTag">{{ t('common.cancel') }}</button>
            <button class="primary-btn" type="button" @click="confirmCustomTag">{{ t('attractions.customTag.add') }}</button>
          </div>
        </div>
      </div>
    </section>

    <!-- 导游服务详情页 -->
    <section v-else-if="currentView === 'guide-detail'" class="section">
      <div class="detail-wrap" v-if="activeGuide">
        <div class="detail-head">
          <div class="detail-title">{{ activeGuide.title }}</div>
          <div class="detail-rating">
            <div class="stars">
              <div class="stars-bg">★★★★★</div>
              <div class="stars-fg" :style="{ width: `${(activeGuide.rating / 5) * 100}%` }">★★★★★</div>
            </div>
            <div class="rating-num">{{ activeGuide.rating.toFixed(1) }}</div>
          </div>
        </div>

        <div class="detail-book-bar">
          <div class="book-bar-left">
            <span class="book-bar-price">¥{{ activeGuide.price }}</span>
            <span class="book-bar-unit">{{ t('attractions.priceUnit') }}</span>
            <span class="book-bar-dot">·</span>
            <span class="book-bar-score">{{ activeGuide.rating.toFixed(1) }} {{ t('attractions.scoreUnit') }}</span>
            <span class="book-bar-dot">·</span>
            <span class="book-bar-score">{{ t('attractions.maxPeopleLabel') }} {{ activeGuide.maxPeople }} {{ t('attractions.peopleUnit') }}</span>
          </div>
          <div class="book-bar-right">
            <!-- 已移除「查看我的预约」按钮：跳转个人中心后无法返回当前景点，体验割裂 -->
            <button class="primary-btn big" type="button" @click="openBooking(activeGuide)">{{ t('attractions.book') }}</button>
          </div>
        </div>

        <div class="detail-imgs">
          <div class="detail-img-left">
            <img class="detail-main" :src="getGuideDetailMainImg(selectedCity)" :alt="t('attractions.guide.mainAlt', { city: displayCity(selectedCity) })" loading="lazy" />
          </div>
          <div class="detail-img-right">
            <img
              class="detail-sub"
              :src="getGuideDetailSubImg(selectedCity, 1)"
              :alt="t('attractions.guide.subAlt', { city: displayCity(selectedCity), index: 1 })"
              loading="lazy"
              @error="(e) => onGuideSubImgError(e, 1)"
            />
            <img
              class="detail-sub"
              :src="getGuideDetailSubImg(selectedCity, 2)"
              :alt="t('attractions.guide.subAlt', { city: displayCity(selectedCity), index: 2 })"
              loading="lazy"
              @error="(e) => onGuideSubImgError(e, 2)"
            />
          </div>
        </div>

        <div class="anchor-bar">
          <button class="anchor" type="button" :class="{ active: activeAnchor === 'overview' }" @click="scrollTo('overview')">{{ t('attractions.guide.anchor.overview') }}</button>
          <button class="anchor" type="button" :class="{ active: activeAnchor === 'detail' }" @click="scrollTo('detail')">{{ t('attractions.guide.anchor.detail') }}</button>
          <button class="anchor" type="button" :class="{ active: activeAnchor === 'comments' }" @click="scrollTo('comments')">{{ t('attractions.guide.anchor.comments') }}</button>
        </div>

        <div class="detail-sections">
          <div ref="overviewRef" class="detail-section">
            <div class="sec-title">{{ t('attractions.guide.anchor.overview') }}</div>
            <div class="sec-text">{{ guideOverviewText }}</div>
          </div>

          <div ref="detailRef" class="detail-section">
            <div class="sec-title">{{ t('attractions.guide.anchor.detail') }}</div>
            <div class="sec-list">
              <div class="sec-li"><span class="li-k">{{ t('attractions.guide.k.route') }}</span><span class="li-v">{{ guideDetailInfo.route }}</span></div>
              <div class="sec-li"><span class="li-k">{{ t('attractions.guide.k.service') }}</span><span class="li-v">{{ guideDetailInfo.service }}</span></div>
              <div class="sec-li"><span class="li-k">{{ t('attractions.guide.k.notice') }}</span><span class="li-v">{{ guideDetailInfo.notice }}</span></div>
              <div class="sec-li"><span class="li-k">{{ t('attractions.guide.k.refund') }}</span><span class="li-v">{{ guideDetailInfo.refund }}</span></div>
              <div class="sec-li"><span class="li-k">{{ t('attractions.guide.k.people') }}</span><span class="li-v">{{ guideDetailInfo.people }}</span></div>
              <div class="sec-li"><span class="li-k">{{ t('attractions.guide.k.maxPeople') }}</span><span class="li-v">{{ activeGuide.maxPeople }} {{ t('attractions.peopleUnit') }}</span></div>
              <div class="sec-li"><span class="li-k">{{ t('attractions.guide.k.duration') }}</span><span class="li-v">{{ guideDetailInfo.duration }}</span></div>
              <div class="sec-li"><span class="li-k">{{ t('attractions.guide.k.addon') }}</span><span class="li-v">{{ guideDetailInfo.addon }}</span></div>
            </div>
          </div>

          <div ref="commentsRef" class="detail-section">
            <div class="sec-title">{{ t('attractions.guide.anchor.comments') }}</div>

            <div class="comment-summary">
              <div class="avg">
                <div class="avg-num">{{ activeGuide.rating.toFixed(1) }}</div>
                <div class="avg-label">{{ t('attractions.guide.avg') }}</div>
              </div>
              <div class="dist">
                <div class="dist-row">
                  <div class="dist-label">{{ t('attractions.guide.dist.good') }}</div>
                  <div class="bar"><div class="bar-inner" :style="{ width: `${commentDist.good}%` }"></div></div>
                  <div class="dist-num">{{ commentDist.good }}%</div>
                </div>
                <div class="dist-row">
                  <div class="dist-label">{{ t('attractions.guide.dist.mid') }}</div>
                  <div class="bar"><div class="bar-inner" :style="{ width: `${commentDist.mid}%` }"></div></div>
                  <div class="dist-num">{{ commentDist.mid }}%</div>
                </div>
                <div class="dist-row">
                  <div class="dist-label">{{ t('attractions.guide.dist.bad') }}</div>
                  <div class="bar"><div class="bar-inner bad" :style="{ width: `${commentDist.bad}%` }"></div></div>
                  <div class="dist-num">{{ commentDist.bad }}%</div>
                </div>
              </div>
            </div>

            <div class="comment-list">
              <div v-for="c in guideComments" :key="c.id" class="comment">
                <img class="avatar" :src="c.avatar" :alt="c.user" />
                <div class="comment-main">
                  <div class="comment-top">
                    <div class="comment-user">
                      <span class="comment-user-name">{{ c.user }}</span>
                      <span class="comment-time">{{ c.time }}</span>
                    </div>
                    <div class="comment-stars" :title="t('attractions.scoreTitle', { score: c.rating })">
                      <div class="stars">
                        <div class="stars-bg">★★★★★</div>
                        <div class="stars-fg" :style="{ width: `${(c.rating / 5) * 100}%` }">★★★★★</div>
                      </div>
                    </div>
                  </div>
                  <div class="comment-text">{{ c.text }}</div>
                  <div v-if="c.photos.length" class="comment-photos">
                    <img v-for="(p, pi) in c.photos" :key="pi" class="comment-photo" :src="p" alt="comment photo" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="section-block">
          <div class="block-title">{{ t('attractions.otherRecommend') }}</div>
          <div class="guide-grid">
            <div v-for="g in otherRecommendations" :key="g.id" class="guide-card">
              <div class="card-img-wrap">
                <img class="card-img clickable" :src="getGuideServiceCoverImg(selectedCity, g.coverIndex)" :alt="g.title" loading="lazy" @click="openGuideDetail(g)" />
              </div>
              <div class="card-body">
                <div class="card-title-row">
                  <div class="card-title">{{ g.title }}</div>
                  <div class="card-rating" :title="t('attractions.scoreTitle', { score: g.rating })">
                    <div class="stars">
                      <div class="stars-bg">★★★★★</div>
                      <div class="stars-fg" :style="{ width: `${(g.rating / 5) * 100}%` }">★★★★★</div>
                    </div>
                    <div class="rating-num">{{ g.rating.toFixed(1) }}</div>
                  </div>
                </div>
                <div class="card-meta">
                  <div class="meta-item"><span class="meta-label">{{ t('attractions.priceLabel') }}</span> ¥{{ g.price }}{{ t('attractions.priceUnit') }}</div>
                  <div class="meta-item"><span class="meta-label">{{ t('attractions.maxPeopleLabel') }}</span> {{ g.maxPeople }} {{ t('attractions.peopleUnit') }}</div>
                </div>
                <div class="card-actions">
                <button class="ghost-btn sm" type="button" @click="openGuideDetail(g)">{{ t('attractions.viewDetail') }}</button>
                <button class="primary-btn sm" type="button" @click="openBooking(g)">{{ t('attractions.book') }}</button>
              </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div v-else class="placeholder">
        <div class="placeholder-title">{{ t('attractions.placeholder.title') }}</div>
        <div class="placeholder-text">{{ t('attractions.placeholder.text') }}</div>
        <button class="primary-btn" type="button" @click="goHome">{{ t('attractions.backHome') }}</button>
      </div>
    </section>

    <!-- 景点预约弹窗 -->
    <div v-if="bookingVisible" class="modal-mask" @click.self="closeBooking">
      <div class="booking-modal">
        <div class="booking-head">
          <div class="booking-title">{{ t('attractions.booking.title') }}</div>
          <button class="booking-close" type="button" @click="closeBooking" :aria-label="t('attractions.booking.close')">✕</button>
        </div>

        <div v-if="bookingGuide" class="booking-summary">
          <img class="booking-cover" :src="getGuideServiceCoverImg(selectedCity, bookingGuide.coverIndex)" :alt="bookingGuide.title" />
          <div class="booking-summary-main">
            <div class="booking-name">{{ bookingGuide.title }}</div>
            <div class="booking-meta">
              {{ displayCity(selectedCity) }} · {{ bookingGuide.rating.toFixed(1) }} {{ t('attractions.scoreUnit') }} · {{ t('attractions.maxPeopleLabel') }} {{ bookingGuide.maxPeople }} {{ t('attractions.peopleUnit') }}
            </div>
          </div>
        </div>

        <div class="booking-form">
          <div class="booking-field">
            <div class="booking-label">{{ t('attractions.booking.date') }}</div>
            <input v-model="bookingForm.date" class="booking-input" type="date" :min="todayStr" />
          </div>

          <div class="booking-field">
            <div class="booking-label">{{ t('attractions.booking.slot') }}</div>
            <select v-model="bookingForm.slot" class="booking-input">
              <option v-for="s in slotOptions" :key="s.k" :value="s.k">{{ s.label }}</option>
            </select>
          </div>

          <div class="booking-field">
            <div class="booking-label">
              {{ t('attractions.booking.people') }}
              <span class="booking-label-tip">{{ t('attractions.booking.peopleTip', { max: bookingGuide?.maxPeople || 1 }) }}</span>
            </div>
            <div class="booking-stepper">
              <button class="step-btn" type="button" @click="changePeople(-1)" :disabled="bookingForm.people <= 1">−</button>
              <div class="step-value">{{ bookingForm.people }}</div>
              <button class="step-btn" type="button" @click="changePeople(1)" :disabled="bookingForm.people >= (bookingGuide?.maxPeople || 1)">＋</button>
            </div>
          </div>

          <div class="booking-field">
            <div class="booking-label">{{ t('attractions.booking.name') }}</div>
            <input v-model="bookingForm.name" class="booking-input" type="text" :placeholder="t('attractions.booking.namePlaceholder')" />
          </div>

          <div class="booking-field">
            <div class="booking-label">{{ t('attractions.booking.phone') }}</div>
            <input v-model="bookingForm.phone" class="booking-input" type="tel" maxlength="11" :placeholder="t('attractions.booking.phonePlaceholder')" />
          </div>

          <div class="booking-field full">
            <div class="booking-label">{{ t('attractions.booking.remark') }}</div>
            <textarea v-model="bookingForm.remark" class="booking-input" rows="2" :placeholder="t('attractions.booking.remarkPlaceholder')"></textarea>
          </div>
        </div>

        <div v-if="bookingError" class="booking-error">{{ bookingError }}</div>

        <div class="booking-footer">
          <div class="booking-total">
            <span class="booking-total-label">{{ t('attractions.booking.estTotal') }}</span>
            <span class="booking-total-num">¥{{ bookingEstimate }}</span>
          </div>
          <div class="booking-actions">
            <button class="ghost-btn" type="button" @click="closeBooking">{{ t('attractions.booking.cancel') }}</button>
            <button class="primary-btn big" type="button" :disabled="bookingSubmitting" @click="submitBooking">
              {{ bookingSubmitting ? t('attractions.booking.submitting') : t('attractions.booking.submit') }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, onUnmounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { ElMessage } from 'element-plus'
import { AssetAPI, AttractionAPI, PersonalAPI, RegionAPI, TravelInspirationAPI, UserAPI } from '@/api'
import { storage } from '@/utils/storage'

// 说明：
// - 你要求的图片路径统一为 public/images/xxx。
// - 在 Vite/Vue 项目里，public 下资源通常以 /images/xxx 访问。

const router = useRouter()
const route = useRoute()

const { t, locale } = useI18n()

const cityOptions = [
  '江门',
  '佛山',
  '肇庆',
  '广州',
  '深圳',
  '中山',
  '东莞',
  '惠州',
  '珠海',
  '香港',
  '澳门'
]

const cityEnMap = {
  江门: 'Jiangmen',
  佛山: 'Foshan',
  肇庆: 'Zhaoqing',
  广州: 'Guangzhou',
  深圳: 'Shenzhen',
  中山: 'Zhongshan',
  东莞: 'Dongguan',
  惠州: 'Huizhou',
  珠海: 'Zhuhai',
  香港: 'Hong Kong',
  澳门: 'Macau'
}

const displayCity = (zhCity) => {
  if (locale.value === 'en') return cityEnMap[zhCity] || zhCity
  return zhCity
}

const cityKeyMap = {
  江门: 'jiangmen',
  佛山: 'foshan',
  肇庆: 'zhaoqing',
  广州: 'guangzhou',
  深圳: 'shenzhen',
  中山: 'zhongshan',
  东莞: 'dongguan',
  惠州: 'huizhou',
  珠海: 'zhuhai',
  香港: 'hong_kong',
  澳门: 'macau'
}

const selectedCity = ref('江门')

// 视图：home / plan / guide-detail
const currentView = ref('home')

watch(
  () => route.query,
  () => {
    const view = typeof route.query.view === 'string' ? route.query.view : ''
    currentView.value = view === 'plan' || view === 'plan-result' || view === 'guide-detail' ? view : 'home'

    const city = typeof route.query.city === 'string' ? route.query.city : ''
    if (city && cityOptions.includes(city)) selectedCity.value = city
  },
  { immediate: true }
)

const mapIcon = ref('/images/map_icon.png')

const onMapIconError = () => {
  if (mapIcon.value !== '/images/map_icon.svg') mapIcon.value = '/images/map_icon.svg'
}

// 城市景点图片：优先使用管理后台「热门景点」分类资源，回退本地 public/images
// 后台命名规范（originalName）：
//   {城市}_风景图          —— 顶部城市主图
//   {城市}_导游服务_{1-4}  —— 导游服务卡片封面
//   {城市}_导游详情_副图_{1-2} —— 导游详情右侧小图
const attractionImgMap = ref({})

const loadAttractionImages = async () => {
  try {
    const images = await AssetAPI.getImagesByCategory('热门景点')
    const map = {}
    ;(images || []).forEach((img) => {
      const name = img.originalName || ''
      const m = name.match(/^(.+?)_(风景图|导游服务_\d+|导游详情_副图_\d+)(?:\.\w+)?$/)
      if (m && cityOptions.includes(m[1]) && img.fileUrl) {
        // 同一名称保留第一条（后台按更新时间排序，取最新）
        if (!map[name]) map[name] = img.fileUrl
      }
    })
    attractionImgMap.value = map
  } catch (e) {
    // 加载失败时全部回退本地图片
    attractionImgMap.value = {}
  }
}

const getCitySceneryImg = (city) =>
  attractionImgMap.value[`${city}_风景图`] || `/images/${city}_风景图.webp`

const getManagedImg = (city, kind, fallback) =>
  attractionImgMap.value[`${city}_${kind}`] || fallback

onMounted(() => {
  loadAttractionImages()
  loadRegionDesc().then(() => loadRegionFeatures())
  loadInspirationQuota()
})
const getCityShortDesc = (city) => {
  // 优先使用后台「地区管理」维护的地区描述
  if (regionDescMap.value[city]) return regionDescMap.value[city]
  const key = cityKeyMap[city]
  if (key) return t(`attractions.cityDesc.${key}`)
  return t('attractions.cityDescFallback')
}

// 地区描述缓存（来自 /api/regions 的 description 字段，管理后台地区管理可编辑）
const regionDescMap = ref({})
const regionIdMap = ref({})
const regionFeatures = ref([])
const regionFeaturesLoading = ref(true)
let regionFeatureRequestSeq = 0

const loadRegionDesc = async () => {
  try {
    const data = await RegionAPI.listRegions()
    const descMap = {}
    const idMap = {}
    ;(data?.regions || []).forEach((r) => {
      if (!r || !r.name) return
      if (r.description) descMap[r.name] = r.description
      if (r.id !== undefined && r.id !== null && r.id !== '') idMap[r.name] = r.id
    })
    regionDescMap.value = descMap
    regionIdMap.value = idMap
  } catch (e) {
    regionDescMap.value = {}
    regionIdMap.value = {}
  }
}

const getFallbackRegionFeatures = (city) => {
  if (city === '江门') {
    return [
      {
        id: 'fallback-kaiping-diaolou',
        title: t('attractions.featureFallback.kaipingDiaolou.title'),
        description: t('attractions.featureFallback.kaipingDiaolou.description'),
        image: ''
      },
      {
        id: 'fallback-jiangmen-chenpi',
        title: t('attractions.featureFallback.jiangmenChenpi.title'),
        description: t('attractions.featureFallback.jiangmenChenpi.description'),
        image: ''
      },
      {
        id: 'fallback-taishan-huangshanfan',
        title: t('attractions.featureFallback.taishanHuangshanfan.title'),
        description: t('attractions.featureFallback.taishanHuangshanfan.description'),
        image: ''
      },
      {
        id: 'fallback-chikan-ancient-town',
        title: t('attractions.featureFallback.chikanAncientTown.title'),
        description: t('attractions.featureFallback.chikanAncientTown.description'),
        image: ''
      }
    ]
  }

  return [
    {
      id: `fallback-${city}`,
      title: t('attractions.featureFallback.genericTitle', { city: displayCity(city) }),
      description: t('attractions.featureFallback.genericDescription'),
      image: ''
    }
  ]
}

const loadRegionFeatures = async () => {
  const city = selectedCity.value
  const requestSeq = ++regionFeatureRequestSeq
  regionFeaturesLoading.value = true

  try {
    let regionId = regionIdMap.value[city]
    if (regionId === undefined || regionId === null) {
      await loadRegionDesc()
      regionId = regionIdMap.value[city]
    }
    if (regionId === undefined || regionId === null) {
      if (requestSeq === regionFeatureRequestSeq) {
        regionFeatures.value = getFallbackRegionFeatures(city)
      }
      return
    }

    const data = await RegionAPI.detail(regionId)
    if (requestSeq !== regionFeatureRequestSeq) return

    const features = (Array.isArray(data?.regionInfo?.features) ? data.regionInfo.features : [])
      .map((feature, index) => ({
        id: feature?.id ?? `${city}-${index}`,
        title: String(feature?.title || feature?.name || '').trim(),
        description: String(feature?.description || feature?.desc || '').trim(),
        image: String(feature?.image || '').trim()
      }))
      .filter((feature) => feature.title)

    regionFeatures.value = features.length ? features : getFallbackRegionFeatures(city)
  } catch (e) {
    if (requestSeq === regionFeatureRequestSeq) {
      regionFeatures.value = getFallbackRegionFeatures(city)
    }
  } finally {
    if (requestSeq === regionFeatureRequestSeq) {
      regionFeaturesLoading.value = false
    }
  }
}

watch(selectedCity, () => {
  if (currentView.value === 'home') loadRegionFeatures()
})

const buildGuideServices = (city) => [
  { id: 1, category: 'default', title: t('attractions.guideService.title1', { city: displayCity(city) }), rating: 4.8, price: 299, maxPeople: 6, coverIndex: 1 },
  { id: 2, category: 'food', title: t('attractions.guideService.title2', { city: displayCity(city) }), rating: 4.6, price: 259, maxPeople: 4, coverIndex: 2 },
  { id: 3, category: 'culture', title: t('attractions.guideService.title3', { city: displayCity(city) }), rating: 4.5, price: 339, maxPeople: 8, coverIndex: 3 },
  { id: 4, category: 'family', title: t('attractions.guideService.title4', { city: displayCity(city) }), rating: 4.7, price: 219, maxPeople: 5, coverIndex: 4 }
]

// 后端导游服务缓存：{ 城市: [服务...] }，管理后台「热门景点管理」可增删改
const backendGuides = ref({})

const getGuidesForCity = (city) => {
  const fromBackend = backendGuides.value[city]
  if (fromBackend && fromBackend.length) return fromBackend
  return buildGuideServices(city)
}

const loadGuides = async () => {
  try {
    const list = await AttractionAPI.getGuidesByCity()
    const map = {}
    ;(list || []).forEach((g) => {
      const c = g.city
      if (!c) return
      if (!map[c]) map[c] = []
      map[c].push({
        id: g.id,
        category: g.category || 'default',
        title: g.title,
        description: g.description || '',
        rating: Number(g.rating) || 4.8,
        price: Number(g.price) || 299,
        maxPeople: g.maxPeople || 6,
        coverIndex: g.coverIndex || 1
      })
    })
    backendGuides.value = map
  } catch (e) {
    backendGuides.value = {}
  }
}

watch(currentView, (view) => {
  if (view === 'guide-detail') loadGuides()
}, { immediate: true })

const guideServices = computed(() => {
  locale.value
  return getGuidesForCity(selectedCity.value)
})
const getGuideServiceCoverImg = (city, idx) =>
  getManagedImg(city, `导游服务_${idx}`, `/images/${city}_导游服务_${idx}.webp`)

const goHome = () => {
  router.push({ path: '/region-explore/attractions', query: { view: 'home', city: selectedCity.value } })
}

const goPlan = () => {
  router.push({ path: '/region-explore/attractions', query: { view: 'plan', city: selectedCity.value } })
}

const openGuideDetail = (guide) => {
  router.push({ path: '/region-explore/attractions', query: { view: 'guide-detail', city: selectedCity.value, guideId: String(guide.id) } })
  // 详情页底部推荐卡片点击后滚回顶部，避免看起来"没有反应"
  nextTick(() => {
    document.querySelector('.content-area')?.scrollTo({ top: 0, behavior: 'smooth' })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  })
}

const activeGuide = ref(null)

watch(
  () => route.query,
  () => {
    if (currentView.value !== 'guide-detail') {
      activeGuide.value = null
      return
    }
    const guideId = typeof route.query.guideId === 'string' ? route.query.guideId : ''
    const idNum = Number(guideId)
    locale.value
    activeGuide.value = getGuidesForCity(selectedCity.value).find((x) => x.id === idNum) || null
  },
  { immediate: true }
)

const getGuideDetailMainImg = (city) =>
  activeGuide.value ? getGuideServiceCoverImg(city, activeGuide.value.coverIndex) : `/images/${city}_导游详情_主图.webp`

const getGuideDetailSubImg = (city, idx) =>
  activeGuide.value
    ? getManagedImg(city, `导游详情_副图_${idx}`, `/images/${city}_导游详情_${activeGuide.value.id}_副图_${idx}.webp`)
    : getManagedImg(city, `导游详情_副图_${idx}`, `/images/${city}_导游详情_副图_${idx}.webp`)

const onGuideSubImgError = (e, idx) => {
  const el = e?.target
  if (!el) return
  // 依次回退：{城市}_导游详情_副图_{idx}.webp → {城市}_导游服务_{idx}.webp → {城市}_风景图.webp
  const city = selectedCity.value
  const chain = [
    getManagedImg(city, `导游详情_副图_${idx}`, `/images/${city}_导游详情_副图_${idx}.webp`),
    getGuideServiceCoverImg(city, idx),
    getCitySceneryImg(city)
  ]
  const cur = el.src || ''
  const next = chain.find((u) => u && !cur.endsWith(u))
  if (next && !cur.endsWith(next)) el.src = next
}

const guideOverviewText = computed(() => {
  const city = displayCity(selectedCity.value)
  const cat = activeGuide.value?.category || 'default'
  if (cat === 'food') return t('attractions.guideText.food', { city })
  if (cat === 'culture') return t('attractions.guideText.culture', { city })
  if (cat === 'family') return t('attractions.guideText.family', { city })
  return t('attractions.guideText.default', { city })
})

const guideDetailInfo = computed(() => {
  const city = displayCity(selectedCity.value)
  return {
    route: t('attractions.guideInfo.route', { city }),
    service: t('attractions.guideInfo.service'),
    notice: t('attractions.guideInfo.notice'),
    refund: t('attractions.guideInfo.refund'),
    people: t('attractions.guideInfo.people'),
    duration: t('attractions.guideInfo.duration'),
    addon: t('attractions.guideInfo.addon')
  }
})

const guideComments = computed(() => {
  const city = selectedCity.value
  return [
    {
      id: 1,
      user: t('attractions.guideComments.sampleUser'),
      rating: 5,
      time: t('attractions.guideComments.sampleTime'),
      avatar: '/images/avatar.png',
      photos: [],
      text: t('attractions.guideComments.sampleText', { city: displayCity(city) })
    },
    {
      id: 2,
      user: t('attractions.guideComments.user2'),
      rating: 5,
      time: t('attractions.guideComments.time2'),
      avatar: '/images/avatar.png',
    photos: ['/images/江门_评论_1_1.webp', '/images/江门_评论_1_2.webp', '/images/江门_评论_1_3.webp'],
      text: t('attractions.guideComments.text2', { city: displayCity(city) })
    },
    {
      id: 3,
      user: t('attractions.guideComments.user3'),
      rating: 4.5,
      time: t('attractions.guideComments.time3'),
      avatar: '/images/avatar.png',
    photos: ['/images/江门_评论_2_1.webp', '/images/江门_评论_2_2.webp', '/images/江门_评论_2_3.webp'],
      text: t('attractions.guideComments.text3', { city: displayCity(city) })
    }
  ]
})

const commentDist = computed(() => ({ good: 100, mid: 0, bad: 0 }))
const otherRecommendations = computed(() => {
  locale.value
  return buildGuideServices(selectedCity.value).slice(0, 4)
})

const overviewRef = ref(null)
const detailRef = ref(null)
const commentsRef = ref(null)
const activeAnchor = ref('overview')

const scrollTo = (key) => {
  const el = key === 'overview' ? overviewRef.value : key === 'detail' ? detailRef.value : commentsRef.value
  if (!el) return
  el.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

// ============ 景点预约 ============
const bookingVisible = ref(false)
const bookingGuide = ref(null)
const bookingError = ref('')
const bookingSubmitting = ref(false)
const bookingForm = reactive({
  date: '',
  slot: 'am',
  people: 1,
  name: '',
  phone: '',
  remark: ''
})

const slotOptions = computed(() => [
  { k: 'am', label: t('attractions.booking.slotAm') },
  { k: 'pm', label: t('attractions.booking.slotPm') },
  { k: 'allday', label: t('attractions.booking.slotAllDay') }
])

const bookingEstimate = computed(() => {
  const g = bookingGuide.value
  if (!g) return 0
  const total = Number(g.price || 0) * Math.max(1, Number(bookingForm.people || 1))
  return Math.round(total * 100) / 100
})

const openBooking = (guide) => {
  if (!guide) return
  bookingGuide.value = guide
  bookingError.value = ''
  if (!bookingForm.date) bookingForm.date = todayStr.value
  if (!bookingForm.slot) bookingForm.slot = 'am'
  if (!bookingForm.people || bookingForm.people < 1) bookingForm.people = 1
  if (!bookingForm.name) bookingForm.name = storage.get('userInfo')?.name || ''
  bookingVisible.value = true
}

const closeBooking = () => {
  bookingVisible.value = false
}

const changePeople = (delta) => {
  const max = Number(bookingGuide.value?.maxPeople || 1)
  const next = Number(bookingForm.people || 1) + delta
  bookingForm.people = Math.min(max, Math.max(1, next))
}

// 已移除「查看我的预约」跳转：会离开当前景点详情页且无法原路返回
const submitBooking = async () => {
  bookingError.value = ''
  const guide = bookingGuide.value
  if (!guide) return

  if (!bookingForm.date) {
    bookingError.value = t('attractions.booking.errDate')
    return
  }
  if (bookingForm.date < todayStr.value) {
    bookingError.value = t('attractions.booking.errPastDate')
    return
  }
  if (!/^1\d{10}$/.test(String(bookingForm.phone || '').trim())) {
    bookingError.value = t('attractions.booking.errPhone')
    return
  }

  bookingSubmitting.value = true
  try {
    await PersonalAPI.createBooking({
      guideId: guide.id,
      city: selectedCity.value,
      guideTitle: guide.title,
      coverImage: getGuideServiceCoverImg(selectedCity.value, guide.coverIndex),
      contactName: String(bookingForm.name || '').trim(),
      contactPhone: String(bookingForm.phone || '').trim(),
      bookingDate: bookingForm.date,
      timeSlot: bookingForm.slot,
      peopleCount: bookingForm.people,
      unitPrice: guide.price,
      remark: String(bookingForm.remark || '').trim()
    })
    bookingVisible.value = false
    bookingGuide.value = null
    // 预约成功提示：用全局 ElMessage（原自定义 toast 只挂在定制行程视图里，
    // 预约弹窗所在的景点详情视图根本渲染不到，导致成功后没有任何提示）
    ElMessage.success(t('attractions.booking.success'))
  } catch (e) {
    const raw = String(e?.message || '')
    if (/No message|404|Not Found|502|Failed to fetch|Network Error/i.test(raw)) {
      bookingError.value = t('attractions.booking.serviceMissing')
    } else {
      bookingError.value = raw || t('attractions.booking.fail')
    }
  } finally {
    bookingSubmitting.value = false
  }
}

const planStep = ref(1)
const planTotalSteps = 4

const timeAnswerMode = ref('date')
const MAX_PLAN_DAYS = 30
const pad2 = (value) => String(value).padStart(2, '0')
const formatLocalDate = (date = new Date()) => {
  const y = date.getFullYear()
  const m = pad2(date.getMonth() + 1)
  const day = pad2(date.getDate())
  return `${y}-${m}-${day}`
}
const parseLocalDate = (value) => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value || ''))
  if (!match) return null
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(year, month - 1, day)
  if (
    date.getFullYear() !== year
    || date.getMonth() !== month - 1
    || date.getDate() !== day
  ) {
    return null
  }
  return date
}
const shiftLocalDate = (value, days) => {
  const date = parseLocalDate(value)
  if (!date) return ''
  date.setDate(date.getDate() + days)
  return formatLocalDate(date)
}
const createDefaultDateRange = () => {
  const today = formatLocalDate()
  return { start: today, end: today }
}
const dateRange = ref(createDefaultDateRange())
const monthPlan = ref({ month: new Date().getMonth() + 1, days: 0 })

const todayStr = ref(formatLocalDate())

const dateRangeEndMin = computed(() => dateRange.value.start || todayStr.value)
const dateRangeEndMax = computed(() => {
  if (!dateRange.value.start) return ''
  return shiftLocalDate(dateRange.value.start, MAX_PLAN_DAYS - 1)
})

const onStartDateChanged = () => {
  const start = dateRange.value.start
  if (!parseLocalDate(start) || start < todayStr.value) {
    dateRange.value = createDefaultDateRange()
    timeAnswerMode.value = 'date'
    return
  }
  const maxEnd = shiftLocalDate(start, MAX_PLAN_DAYS - 1)
  if (
    !parseLocalDate(dateRange.value.end)
    || dateRange.value.end < start
    || dateRange.value.end > maxEnd
  ) {
    dateRange.value.end = start
  }
  timeAnswerMode.value = 'date'
}

const onDateRangeChanged = () => {
  if (dateRange.value.start || dateRange.value.end) timeAnswerMode.value = 'date'
}

const switchToMonthMode = () => {
  timeAnswerMode.value = 'month'
  dateRange.value = createDefaultDateRange()
}

const switchToDateMode = () => {
  timeAnswerMode.value = 'date'
  monthPlan.value.days = 0
  dateRange.value = createDefaultDateRange()
}

const normalizeDays = () => {
  if (typeof monthPlan.value.days !== 'number' || Number.isNaN(monthPlan.value.days)) monthPlan.value.days = 0
  monthPlan.value.days = Math.min(MAX_PLAN_DAYS, Math.max(0, Math.floor(monthPlan.value.days)))
}

const decDays = () => {
  normalizeDays()
  monthPlan.value.days = Math.max(0, monthPlan.value.days - 1)
}

const incDays = () => {
  normalizeDays()
  monthPlan.value.days = Math.min(MAX_PLAN_DAYS, monthPlan.value.days + 1)
}

const travelTypes = ['solo', 'partner', 'friends', 'family']
const travelType = ref('')
const withKids = ref(false)
const withPets = ref(false)

const travelTypeIcons = {
  solo:
    '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M20 21a8 8 0 1 0-16 0" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  partner:
    '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M16 11a4 4 0 1 0-4-4 4 4 0 0 0 4 4Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 13a3 3 0 1 0-3-3 3 3 0 0 0 3 3Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M22 21a7 7 0 0 0-14 0" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M2 21a5 5 0 0 1 8-4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  friends:
    '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M7 11a3 3 0 1 0-3-3 3 3 0 0 0 3 3Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M17 11a3 3 0 1 0-3-3 3 3 0 0 0 3 3Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 13a3 3 0 1 0-3-3 3 3 0 0 0 3 3Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M2 21a6 6 0 0 1 10-4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M22 21a6 6 0 0 0-10-4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  family:
    '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 12a3 3 0 1 0-3-3 3 3 0 0 0 3 3Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M19 10a2 2 0 1 0-2-2 2 2 0 0 0 2 2Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 10a2 2 0 1 0-2-2 2 2 0 0 0 2 2Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M21 21a6 6 0 0 0-12 0" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 21a5 5 0 0 1 11 0" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
}

const interestTags = ['spots', 'food', 'teahouse', 'heritage', 'museum', 'culture', 'tech', 'drama', 'nature', 'shopping', 'folk']
const selectedTags = ref([])
const customTags = ref([])

const selectedTagLabels = computed(() =>
  selectedTags.value.map((tag) => {
    if (interestTags.includes(tag)) return t(`attractions.interestTags.${tag}`)
    return tag
  })
)

const toggleTag = (tag) => {
  const idx = selectedTags.value.indexOf(tag)
  if (idx >= 0) selectedTags.value.splice(idx, 1)
  else selectedTags.value.push(tag)
}

const showTagModal = ref(false)
const customTagInput = ref('')

const openCustomTag = () => {
  showTagModal.value = true
  customTagInput.value = ''
}

const closeCustomTag = () => {
  showTagModal.value = false
}

const confirmCustomTag = () => {
  const v = customTagInput.value.trim()
  if (!v) return
  if (!customTags.value.includes(v)) customTags.value.push(v)
  if (!selectedTags.value.includes(v)) selectedTags.value.push(v)
  showTagModal.value = false
}

const climateOptions = ['warm_humid', 'cool_dry', 'four_seasons', 'no_preference']
const foodOptions = ['chinese', 'western', 'no_preference']
const sceneryOptions = ['lake', 'mountain', 'both']
const activityOptions = ['exciting', 'relaxing', 'no_preference']
const envOptions = ['quiet', 'lively', 'moderate']

const climatePref = ref('no_preference')
const foodPref = ref('no_preference')
const sceneryPref = ref('both')
const activityPref = ref('no_preference')
const envPref = ref('moderate')

const formError = ref('')
const toastMsg = ref('')
const isGenerating = ref(false)
const inspirationQuota = ref(null)
const inspirationQuotaExhausted = computed(() =>
  !!inspirationQuota.value && Number(inspirationQuota.value.inspirationRemaining) <= 0
)

const loadInspirationQuota = async () => {
  if (!storage.get('token')) {
    inspirationQuota.value = null
    return
  }
  try {
    inspirationQuota.value = await UserAPI.getAiQuota()
  } catch (e) {
    inspirationQuota.value = null
  }
}
const itineraryPlans = ref([])
const planWarnings = ref([])
const planRequestId = ref('')
const activeDayIndex = ref(0)
const primaryPlan = computed(() => itineraryPlans.value[0] || null)
const primaryPlanDays = computed(() => {
  const days = primaryPlan.value?.days
  return Array.isArray(days) ? days : []
})
const activeDayCount = computed(() => primaryPlanDays.value.length)
const activeDay = computed(() => primaryPlanDays.value[activeDayIndex.value] || null)
const displayBlocks = computed(() => {
  if (activeDay.value && Array.isArray(activeDay.value.blocks)) return activeDay.value.blocks
  return Array.isArray(primaryPlan.value?.blocks) ? primaryPlan.value.blocks : []
})

let toastTimer = null

const showToast = (msg) => {
  toastMsg.value = msg
  if (toastTimer) window.clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => {
    toastMsg.value = ''
    toastTimer = null
  }, 2000)
}

const generationMessageIndex = ref(0)
const generationMessages = computed(() => [
  t('attractions.generation.organizing'),
  t('attractions.generation.composing'),
  t('attractions.generation.checking')
])
let generationMessageTimer = null

const stopGenerationMessages = () => {
  if (generationMessageTimer) {
    window.clearTimeout(generationMessageTimer)
    generationMessageTimer = null
  }
}

const advanceGenerationMessage = () => {
  if (!isGenerating.value) return
  const lastIndex = generationMessages.value.length - 1
  if (generationMessageIndex.value >= lastIndex) return

  generationMessageTimer = window.setTimeout(() => {
    generationMessageTimer = null
    generationMessageIndex.value = Math.min(
      generationMessageIndex.value + 1,
      generationMessages.value.length - 1
    )
    advanceGenerationMessage()
  }, 1600)
}

watch(isGenerating, (active) => {
  stopGenerationMessages()
  generationMessageIndex.value = 0
  if (active) {
    advanceGenerationMessage()
  }
})

onUnmounted(() => {
  stopGenerationMessages()
  if (toastTimer) window.clearTimeout(toastTimer)
})

const validateStep = (step) => {
  if (step === 1) {
    if (timeAnswerMode.value === 'date') {
      const start = dateRange.value.start
      const end = dateRange.value.end
      if (!start || !end) return t('attractions.validation.fillDateOrMonth')
      if (start < todayStr.value) return t('attractions.validation.startNotBeforeToday')
      if (end < start) return t('attractions.validation.endNotBeforeStart')
      const maxEnd = shiftLocalDate(start, MAX_PLAN_DAYS - 1)
      if (end > maxEnd) return t('attractions.validation.endNotBeyond7')
    } else {
      normalizeDays()
      if (!monthPlan.value.month || monthPlan.value.month < 1 || monthPlan.value.month > 12) return t('attractions.validation.monthRange')
      if (monthPlan.value.days <= 0 || monthPlan.value.days > MAX_PLAN_DAYS) return t('attractions.validation.daysPositive')
    }
  }
  if (step === 2) {
    if (!travelType.value) return t('attractions.validation.chooseTravelType')
  }
  if (step === 3) {
    if (!selectedTags.value.length) return t('attractions.validation.chooseAtLeastOneTag')
  }
  return ''
}

const nextStep = () => {
  const err = validateStep(planStep.value)
  if (err) {
    showToast(err)
    return
  }
  planStep.value = Math.min(planTotalSteps, planStep.value + 1)
}

const prevStep = () => {
  if (isGenerating.value) return
  planStep.value = Math.max(1, planStep.value - 1)
}

// 点击进度条回到已完成的步骤
const goToStep = (s) => {
  if (isGenerating.value) return
  if (s >= 1 && s < planStep.value) {
    planStep.value = s
  }
}

// 已选内容摘要（Hero 下方 chips 展示）
const planSummary = computed(() => {
  const items = []
  if (timeAnswerMode.value === 'month') {
    items.push({ k: t('attractions.summary.time'), v: `${monthPlan.value.month} ${t('attractions.summary.monthUnit')} · ${monthPlan.value.days} ${t('attractions.summary.dayUnit')}` })
  } else if (dateRange.value.start) {
    items.push({ k: t('attractions.summary.time'), v: `${dateRange.value.start} ~ ${dateRange.value.end || '…'}` })
  }
  if (travelType.value) {
    items.push({ k: t('attractions.summary.type'), v: t(`attractions.travelTypes.${travelType.value}`) })
  }
  if (selectedTags.value.length) {
    items.push({ k: t('attractions.summary.interest'), v: selectedTagLabels.value.join('、') })
  }
  return items
})

const validateForm = () => {
  const s1 = validateStep(1)
  if (s1) return s1
  const s2 = validateStep(2)
  if (s2) return s2
  const s3 = validateStep(3)
  if (s3) return s3
  return ''
}

const hideBrokenImage = (event) => {
  if (event?.target) event.target.style.display = 'none'
}

const onFeatureImageError = (feature, event) => {
  if (feature) feature.image = ''
  hideBrokenImage(event)
}

const onPoiImageError = (poi, event) => {
  if (poi) poi.image = ''
  hideBrokenImage(event)
}

const formatPlanTitle = (title) => {
  const text = String(title || '').trim()
  if (!text) return ''
  return text
    .replace(/\s*(?:[（(【\[]\s*)?方案\s*[一二三四五六七八九十\d]+\s*(?:[)）】\]])?\s*$/u, '')
    .trim()
}

const formatBlockTheme = (theme, period) => {
  const periodToken = '(?:上午|午餐|午后|下午|傍晚|晚上|夜间)'
  const separator = '(?:\\s*[·•:：\\-|｜]\\s*|\\s+)'
  const adjacentPrefix = new RegExp(`^${periodToken}(?=${periodToken}${separator})`)
  const leadingPrefix = new RegExp(`^${periodToken}${separator}`)
  let text = String(theme || '').trim()

  text = text.replace(adjacentPrefix, '')
  while (leadingPrefix.test(text)) {
    text = text.replace(leadingPrefix, '').trimStart()
  }

  return text || t(`attractions.period.${period}`)
}

const redirectToLogin = () => {
  const redirect = router.resolve({
    path: route.path,
    query: {
      ...route.query,
      view: 'plan',
      city: selectedCity.value,
      step: String(planStep.value)
    }
  }).fullPath
  router.push({ path: '/login', query: { redirect } })
}

const buildTravelInspirationPayload = () => ({
  timeAnswerMode: timeAnswerMode.value,
  dateRange: timeAnswerMode.value === 'date' ? { ...dateRange.value } : null,
  monthPlan: timeAnswerMode.value === 'month' ? { ...monthPlan.value } : null,
  travelType: travelType.value,
  withKids: withKids.value,
  withPets: withPets.value,
  selectedTags: [...selectedTags.value],
  customTags: customTags.value.filter((tag) => selectedTags.value.includes(tag)),
  climatePref: climatePref.value,
  foodPref: foodPref.value,
  sceneryPref: sceneryPref.value,
  activityPref: activityPref.value,
  envPref: envPref.value,
  locale: locale.value === 'en' ? 'en-US' : 'zh-CN'
})

const resolveGenerateErrorMessage = (error) => {
  const message = String(error?.message || '').trim()
  if (!message || /network error|failed to fetch|timeout|timed out|网络/i.test(message)) {
    return t('attractions.generateFailed')
  }
  return message
}

const isUnauthorizedGenerateError = (error) => {
  const status = Number(
    error?.response?.status
    || error?.status
    || error?.response?.data?.code
    || error?.code
  )
  const message = String(error?.message || '')
  return status === 401
    || !storage.get('token')
    || /登录已过期|请重新登录|unauthorized|invalid token/i.test(message)
}

const onGenerate = async () => {
  formError.value = ''

  const err = validateForm()
  if (err) {
    formError.value = err
    showToast(err)
    return
  }

  savePlanDraft()
  if (!storage.get('token')) {
    ElMessage.info(t('attractions.loginRequired'))
    redirectToLogin()
    return
  }
  if (inspirationQuotaExhausted.value) {
    const message = t('attractions.quotaExhausted')
    formError.value = message
    showToast(message)
    return
  }

  isGenerating.value = true
  itineraryPlans.value = []
  planWarnings.value = []
  planRequestId.value = ''
  try {
    let regionId = regionIdMap.value[selectedCity.value]
    if (regionId === undefined || regionId === null) {
      await loadRegionDesc()
      regionId = regionIdMap.value[selectedCity.value]
    }
    if (regionId === undefined || regionId === null) {
      const message = t('attractions.regionNotFound')
      formError.value = message
      showToast(message)
      return
    }

    const result = await TravelInspirationAPI.generate(
      regionId,
      buildTravelInspirationPayload()
    )
    const plans = Array.isArray(result?.plans) ? result.plans : []
    if (!plans.length) throw new Error(t('attractions.noPlans'))

    itineraryPlans.value = plans.slice(0, 1)
    activeDayIndex.value = 0
    planWarnings.value = Array.isArray(result?.warnings)
      ? result.warnings.filter((item) => typeof item === 'string' && item.trim())
      : []
    planRequestId.value = typeof result?.requestId === 'string' ? result.requestId : ''
    savePlanResult()
    router.push({ path: '/region-explore/attractions', query: { view: 'plan-result', city: selectedCity.value } })
  } catch (e) {
    if (isUnauthorizedGenerateError(e)) {
      ElMessage.info(t('attractions.loginRequired'))
      redirectToLogin()
      return
    }
    planStep.value = 4
    const message = resolveGenerateErrorMessage(e)
    formError.value = message
    showToast(message)
  } finally {
    isGenerating.value = false
    loadInspirationQuota()
  }
}

const backToPlan = () => {
  savePlanDraft()
  router.push({ path: '/region-explore/attractions', query: { view: 'plan', city: selectedCity.value, step: '4' } })
}

const getPlanDraftKey = (city) => `region-attractions:plan-draft:${city}`
const getPlanResultKey = (city) => `region-attractions:plan-result:${city}`

const normalizeDraftDateRange = (draftRange) => {
  const today = formatLocalDate()
  if (!draftRange || typeof draftRange !== 'object') {
    return { start: today, end: today }
  }

  const start = String(draftRange.start || '')
  const end = String(draftRange.end || '')
  const maxEnd = shiftLocalDate(start, MAX_PLAN_DAYS - 1)
  const isValid = parseLocalDate(start)
    && parseLocalDate(end)
    && start >= today
    && end >= start
    && Boolean(maxEnd)
    && end <= maxEnd

  return isValid ? { start, end } : { start: today, end: today }
}

const savePlanDraft = () => {
  storage.set(getPlanDraftKey(selectedCity.value), {
    timeAnswerMode: timeAnswerMode.value,
    dateRange: { ...dateRange.value },
    monthPlan: { ...monthPlan.value },
    travelType: travelType.value,
    withKids: withKids.value,
    withPets: withPets.value,
    selectedTags: [...selectedTags.value],
    customTags: [...customTags.value],
    climatePref: climatePref.value,
    foodPref: foodPref.value,
    sceneryPref: sceneryPref.value,
    activityPref: activityPref.value,
    envPref: envPref.value,
    savedAt: Date.now()
  })
}

const restorePlanDraft = () => {
  const draft = storage.get(getPlanDraftKey(selectedCity.value))
  if (!draft) return
  if (draft.timeAnswerMode === 'date' || draft.timeAnswerMode === 'month') timeAnswerMode.value = draft.timeAnswerMode
  dateRange.value = normalizeDraftDateRange(draft.dateRange)
  if (draft.monthPlan && typeof draft.monthPlan === 'object') {
    const m = Number(draft.monthPlan.month)
    const d = Number(draft.monthPlan.days)
    monthPlan.value = {
      month: Number.isFinite(m) && m >= 1 && m <= 12 ? m : new Date().getMonth() + 1,
      days: Number.isFinite(d) && d >= 0 ? Math.min(MAX_PLAN_DAYS, Math.floor(d)) : 0
    }
  }
  if (typeof draft.travelType === 'string') travelType.value = draft.travelType
  if (typeof draft.withKids === 'boolean') withKids.value = draft.withKids
  if (typeof draft.withPets === 'boolean') withPets.value = draft.withPets
  if (Array.isArray(draft.customTags)) customTags.value = [...draft.customTags]
  if (Array.isArray(draft.selectedTags)) selectedTags.value = [...draft.selectedTags]
  if (typeof draft.climatePref === 'string') climatePref.value = draft.climatePref
  if (typeof draft.foodPref === 'string') foodPref.value = draft.foodPref
  if (typeof draft.sceneryPref === 'string') sceneryPref.value = draft.sceneryPref
  if (typeof draft.activityPref === 'string') activityPref.value = draft.activityPref
  if (typeof draft.envPref === 'string') envPref.value = draft.envPref
}

const savePlanResult = () => {
  storage.set(getPlanResultKey(selectedCity.value), {
    schemaVersion: 3,
    city: selectedCity.value,
    requestId: planRequestId.value,
    plans: Array.isArray(itineraryPlans.value) ? itineraryPlans.value : [],
    warnings: Array.isArray(planWarnings.value) ? planWarnings.value : [],
    savedAt: Date.now()
  })
}

const restorePlanResult = () => {
  const key = getPlanResultKey(selectedCity.value)
  const data = storage.get(key)
  const isValid = data
    && data.schemaVersion === 3
    && Array.isArray(data.plans)
    && data.plans.length === 1
    && data.plans.every((plan) => plan && Array.isArray(plan.days) && plan.days.length > 0)
  if (!isValid) {
    if (data) storage.remove(key)
    itineraryPlans.value = []
    planWarnings.value = []
    planRequestId.value = ''
    return
  }
  itineraryPlans.value = data.plans
  activeDayIndex.value = 0
  planWarnings.value = Array.isArray(data.warnings) ? data.warnings : []
  planRequestId.value = typeof data.requestId === 'string' ? data.requestId : ''
}

watch(
  () => route.query,
  () => {
    if (currentView.value === 'plan') {
      restorePlanDraft()
      const step = typeof route.query.step === 'string' ? route.query.step : ''
      if (step === '4') planStep.value = 4
    }
    if (currentView.value === 'plan-result') {
      if (!itineraryPlans.value.length) restorePlanResult()
    }
  },
  { immediate: true }
)

watch(
  [
    timeAnswerMode,
    dateRange,
    monthPlan,
    travelType,
    withKids,
    withPets,
    selectedTags,
    customTags,
    climatePref,
    foodPref,
    sceneryPref,
    activityPref,
    envPref
  ],
  () => {
    if (currentView.value === 'plan') {
      formError.value = ''
      savePlanDraft()
    }
  },
  { deep: true }
)
</script>

<style scoped>
.gbaa-page {
  width: 100%;
  min-height: 100%;
  box-sizing: border-box;
  padding: 16px;
  background: linear-gradient(135deg, #b2e6e6 0%, #85d8d8 100%);
  color: #055d6f;
}

.page-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 12px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(10px);
  box-shadow: 0 10px 30px rgba(5, 93, 111, 0.12);
}

.head-title {
  font-size: 20px;
  font-weight: 800;
  color: #023c48;
}

.head-subtitle {
  margin-top: 2px;
  font-size: 12px;
  color: rgba(2, 60, 72, 0.75);
}

.head-right {
  display: flex;
  align-items: center;
  gap: 10px;
}

.section {
  margin-top: 14px;
}

/* 行程方案结果页标题：显式固定样式，避免继承异常字号 */
.plan-wrap {
  max-width: 960px;
  margin: 0 auto;
}

.plan-title {
  font-size: 24px;
  font-weight: 900;
  line-height: 1.35;
  color: #023c48;
}

.plan-subtitle {
  margin-top: 6px;
  font-size: 14px;
  line-height: 1.5;
  color: rgba(2, 60, 72, 0.68);
}

.city-selector {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.8);
  box-shadow: 0 10px 30px rgba(5, 93, 111, 0.1);
}

.selector-label {
  font-weight: 800;
  color: #023c48;
  font-size: 14px;
}

.selector-control {
  display: flex;
  align-items: center;
  gap: 10px;
}

.city-select {
  height: 40px;
  padding: 0 12px;
  border-radius: 10px;
  border: 1px solid rgba(5, 93, 111, 0.2);
  outline: none;
  background: #fff;
  color: #023c48;
  transition: box-shadow 0.2s ease, transform 0.2s ease;
}

.city-select:focus {
  box-shadow: 0 0 0 4px rgba(4, 144, 165, 0.18);
}

.selector-tip {
  font-size: 12px;
  color: rgba(2, 60, 72, 0.7);
}

.hero {
  margin-top: 12px;
  display: grid;
  grid-template-columns: 1.15fr 0.85fr;
  gap: 14px;
  align-items: center;
  padding: 12px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.85);
  box-shadow: 0 10px 30px rgba(5, 93, 111, 0.1);
}

.hero-img {
  width: 100%;
  height: 260px;
  object-fit: cover;
  border-radius: 12px;
}

.city-title-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.map-icon {
  width: 20px;
  height: 20px;
}

.city-title {
  font-size: 20px;
  font-weight: 900;
  color: #023c48;
}

.city-desc {
  margin-top: 10px;
  font-size: 14px;
  color: rgba(2, 60, 72, 0.82);
}

.small-note {
  margin-top: 10px;
  font-size: 12px;
  color: rgba(2, 60, 72, 0.7);
}

.section-block {
  margin-top: 18px;
}

.feature-section-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
  margin: 10px 2px 12px;
}

.block-title {
  font-size: 16px;
  font-weight: 900;
  color: #023c48;
}

.block-subtitle {
  margin-top: 4px;
  color: rgba(2, 60, 72, 0.68);
  font-size: 12px;
  line-height: 1.5;
}

.feature-status {
  padding: 24px 16px;
  border-radius: 12px;
  border: 1px dashed rgba(5, 93, 111, 0.2);
  background: rgba(255, 255, 255, 0.72);
  color: rgba(2, 60, 72, 0.72);
  font-size: 13px;
  text-align: center;
}

.feature-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.feature-card {
  display: grid;
  grid-template-columns: 92px minmax(0, 1fr);
  align-items: center;
  gap: 12px;
  min-height: 88px;
  padding: 10px;
  border-radius: 12px;
  border: 1px solid rgba(5, 93, 111, 0.13);
  background: rgba(255, 255, 255, 0.9);
  box-shadow: 0 6px 18px rgba(5, 93, 111, 0.07);
}

.feature-thumb {
  width: 92px;
  height: 68px;
  overflow: hidden;
  border-radius: 10px;
  background: linear-gradient(145deg, rgba(4, 144, 165, 0.16), rgba(145, 233, 195, 0.24));
  display: flex;
  align-items: center;
  justify-content: center;
}

.feature-img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.feature-mark {
  color: #056779;
  font-size: 24px;
  font-weight: 900;
}

.feature-copy {
  min-width: 0;
}

.feature-title {
  color: #023c48;
  font-size: 14px;
  font-weight: 900;
  line-height: 1.35;
}

.feature-desc {
  display: -webkit-box;
  margin-top: 4px;
  overflow: hidden;
  color: rgba(2, 60, 72, 0.72);
  font-size: 12px;
  line-height: 1.55;
  overflow-wrap: anywhere;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

@media (hover: hover) and (pointer: fine) {
  .feature-card:hover {
    border-color: rgba(4, 144, 165, 0.28);
    box-shadow: 0 10px 24px rgba(5, 93, 111, 0.11);
  }
}

.guide-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}

.guide-card {
  border-radius: 14px;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.92);
  box-shadow: 0 10px 26px rgba(5, 93, 111, 0.1);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.guide-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 16px 34px rgba(5, 93, 111, 0.16);
}

.card-img {
  width: 100%;
  height: 140px;
  object-fit: cover;
  display: block;
}

.card-body {
  padding: 12px;
}

.card-title-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
}

.card-title {
  font-weight: 900;
  color: #023c48;
  line-height: 1.2;
  font-size: 14px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.card-meta {
  margin: 10px 0;
  display: flex;
  justify-content: space-between;
  gap: 12px;
  font-size: 12px;
  color: rgba(2, 60, 72, 0.78);
}

.meta-label {
  color: rgba(2, 60, 72, 0.6);
  margin-right: 6px;
}

.stars {
  position: relative;
  font-size: 14px;
  line-height: 1;
  letter-spacing: 1px;
}

.stars-bg {
  color: rgba(2, 60, 72, 0.18);
}

.stars-fg {
  position: absolute;
  left: 0;
  top: 0;
  overflow: hidden;
  color: #ffb300;
  white-space: nowrap;
}

.rating-num {
  font-size: 12px;
  color: rgba(2, 60, 72, 0.8);
  margin-top: 2px;
  text-align: right;
}

.primary-btn,
.ghost-btn {
  height: 38px;
  padding: 0 14px;
  border-radius: 12px;
  border: 1px solid transparent;
  cursor: pointer;
  transition: transform 0.15s ease, box-shadow 0.2s ease, background-color 0.2s ease;
}

.primary-btn {
  background: linear-gradient(135deg, #0490a5, #06c3b6);
  color: #fff;
  box-shadow: 0 10px 20px rgba(4, 144, 165, 0.22);
}

.primary-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 14px 26px rgba(4, 144, 165, 0.28);
}

.primary-btn:active {
  transform: translateY(0);
}

.primary-btn.big {
  height: 44px;
  padding: 0 16px;
  font-weight: 800;
}

.ghost-btn {
  background: rgba(255, 255, 255, 0.9);
  border-color: rgba(5, 93, 111, 0.2);
  color: #023c48;
}

.ghost-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 10px 20px rgba(5, 93, 111, 0.12);
}

.ghost-btn:disabled,
.primary-btn:disabled {
  cursor: not-allowed;
  opacity: 0.6;
  transform: none;
  box-shadow: none;
}

.link-btn {
  margin-top: 8px;
  border: none;
  background: transparent;
  padding: 0;
  color: #0490a5;
  cursor: pointer;
  text-decoration: underline;
}

.link-btn:hover {
  color: #037b8d;
}

.placeholder {
  padding: 22px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.9);
  box-shadow: 0 10px 30px rgba(5, 93, 111, 0.1);
}

.placeholder-title {
  font-size: 18px;
  font-weight: 900;
  color: #023c48;
}

.placeholder-text {
  margin: 10px 0 14px;
  font-size: 14px;
  color: rgba(2, 60, 72, 0.8);
}

/* =========================
 * 行程定制页
 * ========================= */

.plan-shell {
  max-width: 940px;
  margin: 0 auto;
  border-radius: 18px;
  overflow: hidden;
  background: #ffffff;
  box-shadow: 0 14px 34px rgba(5, 93, 111, 0.13);
}

/* Hero 封面 */
.plan-hero {
  position: relative;
  height: 156px;
  overflow: hidden;
}

.plan-hero-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.plan-hero-mask {
  position: absolute;
  inset: 0;
  background: linear-gradient(100deg, rgba(4, 62, 74, 0.88) 0%, rgba(5, 93, 111, 0.62) 45%, rgba(10, 122, 143, 0.28) 100%);
}

.plan-hero-content {
  position: relative;
  z-index: 1;
  height: 100%;
  padding: 18px 24px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 6px;
}

.plan-hero-badge {
  display: inline-flex;
  align-items: center;
  width: fit-content;
  padding: 5px 12px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.18);
  border: 1px solid rgba(255, 255, 255, 0.35);
  backdrop-filter: blur(6px);
  color: #ffffff;
  font-weight: 900;
  font-size: 15px;
  letter-spacing: 0.5px;
}

.plan-hero-sub {
  color: rgba(255, 255, 255, 0.85);
  font-size: 13px;
}

.plan-hero-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 2px;
}

.plan-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  max-width: 280px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  padding: 4px 12px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.92);
  color: #055d6f;
  font-size: 12px;
  font-weight: 700;
}

.plan-chip-k {
  color: #0a7a8f;
  opacity: 0.75;
  font-weight: 900;
}

/* 主体：步骤轨 + 内容卡 */
.plan-body {
  display: grid;
  grid-template-columns: 178px minmax(0, 1fr);
  gap: 0;
}

.plan-rail {
  padding: 18px 8px 18px 18px;
  border-right: 1px dashed rgba(5, 93, 111, 0.18);
  display: flex;
  flex-direction: column;
  background: linear-gradient(180deg, rgba(145, 233, 195, 0.08), rgba(77, 208, 225, 0.05));
}

.rail-node {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 7px 8px;
  border-radius: 10px;
  user-select: none;
  transition: background-color 0.2s ease;
}

.rail-node.clickable {
  cursor: pointer;
}

.rail-node.clickable:hover {
  background: rgba(77, 208, 225, 0.12);
}

.rail-dot {
  flex: none;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 900;
  font-size: 13px;
  color: rgba(2, 60, 72, 0.5);
  background: #ffffff;
  border: 2px solid rgba(5, 93, 111, 0.2);
  transition: all 0.25s ease;
}

.rail-node.active .rail-dot {
  color: #ffffff;
  background: linear-gradient(135deg, #0490a5, #06c3b6);
  border-color: transparent;
  box-shadow: 0 6px 14px rgba(4, 144, 165, 0.35);
  transform: scale(1.06);
}

.rail-node.done .rail-dot {
  color: #ffffff;
  background: rgba(6, 195, 182, 0.8);
  border-color: transparent;
}

.rail-label {
  font-size: 13px;
  font-weight: 800;
  color: rgba(2, 60, 72, 0.55);
  white-space: nowrap;
}

.rail-node.active .rail-label {
  color: #0490a5;
}

.rail-node.done .rail-label {
  color: rgba(2, 60, 72, 0.85);
}

.rail-line {
  width: 2px;
  height: 16px;
  margin-left: 23px;
  border-radius: 2px;
  background: rgba(5, 93, 111, 0.15);
}

.rail-line.filled {
  background: linear-gradient(180deg, rgba(6, 195, 182, 0.85), rgba(4, 144, 165, 0.6));
}

.plan-main {
  min-width: 0;
  padding: 12px;
  background: rgba(238, 249, 249, 0.68);
}

.plan-stage-card {
  padding: 18px 20px;
  border-radius: 14px;
  border: 1px solid rgba(5, 93, 111, 0.12);
  background: #ffffff;
  box-shadow: 0 7px 20px rgba(5, 93, 111, 0.07);
}

.stage-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 8px;
}

.stage-step {
  color: rgba(2, 60, 72, 0.62);
  font-size: 12px;
  font-weight: 800;
}

.stage-name {
  color: #056779;
  font-size: 12px;
  font-weight: 900;
}

/* 顶部细进度条 */
.plan-progress-track {
  height: 5px;
  border-radius: 5px;
  background: rgba(5, 93, 111, 0.1);
  overflow: hidden;
  margin-bottom: 14px;
}

.plan-progress-fill {
  height: 100%;
  border-radius: 5px;
  background: linear-gradient(90deg, #06c3b6, #0490a5);
  transition: width 220ms cubic-bezier(0.23, 1, 0.32, 1);
}

.qa-block {
  padding: 4px 0 0;
  font-size: 14px;
  background: transparent;
  border: none;
  box-shadow: none;
}

.qa-title {
  font-weight: 900;
  color: #023c48;
  margin-bottom: 12px;
  font-size: 17px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.qa-title::before {
  content: '';
  width: 4px;
  height: 18px;
  border-radius: 4px;
  background: linear-gradient(180deg, #0490a5, #06c3b6);
  flex: none;
}

.qa-desc {
  margin-top: -5px;
  margin-bottom: 10px;
  font-size: 13px;
  color: rgba(2, 60, 72, 0.7);
}

@media (max-width: 860px) {
  .plan-body {
    grid-template-columns: 1fr;
  }

  .plan-rail {
    flex-direction: row;
    align-items: center;
    justify-content: center;
    gap: 4px;
    padding: 12px;
    border-right: none;
    border-bottom: 1px dashed rgba(5, 93, 111, 0.18);
    flex-wrap: wrap;
  }

  .rail-node {
    padding: 4px 8px;
  }

  .rail-line {
    width: 18px;
    height: 2px;
    margin-left: 0;
    align-self: center;
  }

  .plan-hero {
    height: 144px;
  }

  .plan-main {
    padding: 10px;
  }

  .plan-stage-card {
    padding: 14px;
  }
}

.toast {
  position: sticky;
  top: 10px;
  z-index: 2;
  margin-top: 10px;
  padding: 10px 18px;
  border-radius: 999px;
  background: linear-gradient(135deg, rgba(181, 71, 8, 0.95), rgba(255, 183, 0, 0.92));
  border: none;
  color: #ffffff;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.3px;
  box-shadow: 0 10px 26px rgba(120, 60, 8, 0.3);
  backdrop-filter: blur(8px);
  width: fit-content;
  max-width: 100%;
}

.generation-panel {
  display: grid;
  grid-template-columns: 30px minmax(0, 1fr);
  gap: 8px 12px;
  align-items: center;
  min-height: 156px;
  padding: 18px;
  border-radius: 14px;
  border: 1px solid rgba(4, 144, 165, 0.18);
  background: linear-gradient(135deg, rgba(4, 144, 165, 0.07), rgba(145, 233, 195, 0.12));
}

.generation-spinner {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  border: 3px solid rgba(4, 144, 165, 0.18);
  border-top-color: #0490a5;
  animation: generation-spin 0.8s linear infinite;
}

.generation-copy {
  min-width: 0;
}

.generation-title {
  color: #023c48;
  font-size: 15px;
  font-weight: 900;
  line-height: 1.5;
}

.generation-sub {
  margin-top: 4px;
  color: rgba(2, 60, 72, 0.7);
  font-size: 12px;
  line-height: 1.55;
}

.generation-steps {
  grid-column: 2;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 6px;
  margin-top: 4px;
}

.generation-step {
  height: 4px;
  border-radius: 999px;
  background: rgba(5, 93, 111, 0.13);
  transition: background-color 180ms ease;
}

.generation-step.active {
  background: #0798a8;
}

@keyframes generation-spin {
  to {
    transform: rotate(360deg);
  }
}

.field-stack {
  display: grid;
  gap: 12px;
}

.step-sub {
  font-size: 12px;
  color: rgba(2, 60, 72, 0.7);
}

.step-actions {
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px dashed rgba(5, 93, 111, 0.18);
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
}

.travel-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}

.travel-card {
  position: relative;
  padding: 14px 12px;
  border-radius: 14px;
  border: 1px solid rgba(5, 93, 111, 0.18);
  background: rgba(255, 255, 255, 0.9);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  font-weight: 900;
  color: #023c48;
  transition: transform 0.15s ease, box-shadow 0.2s ease, background-color 0.2s ease;
}

.travel-card:hover {
  transform: translateY(-1px);
  box-shadow: 0 10px 20px rgba(5, 93, 111, 0.12);
}

.travel-card.active {
  background: linear-gradient(135deg, rgba(4, 144, 165, 0.18), rgba(6, 195, 182, 0.16));
  border-color: rgba(4, 144, 165, 0.35);
}

.travel-icon {
  width: 22px;
  height: 22px;
  color: rgba(2, 60, 72, 0.85);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.travel-text {
  font-size: 13px;
}

.travel-check {
  position: absolute;
  right: 10px;
  top: 10px;
  width: 22px;
  height: 22px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: rgba(2, 60, 72, 0.08);
}

.qa-content {
  padding-top: 2px;
}

.field-row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.field {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.field-label {
  font-size: 12px;
  color: rgba(2, 60, 72, 0.75);
  margin-bottom: 6px;
}

.input {
  display: block;
  width: 100%;
  height: 40px;
  padding: 0 12px;
  border-radius: 12px;
  border: 1px solid rgba(5, 93, 111, 0.2);
  outline: none;
  background: #fff;
  box-sizing: border-box;
  font-size: 14px;
  transition: box-shadow 0.2s ease;
}

.input:focus {
  box-shadow: 0 0 0 4px rgba(4, 144, 165, 0.18);
}

.stepper {
  display: grid;
  grid-template-columns: 40px 1fr 40px;
  gap: 8px;
  align-items: center;
}

.stepper-btn {
  height: 40px;
  border-radius: 12px;
  border: 1px solid rgba(5, 93, 111, 0.2);
  background: rgba(255, 255, 255, 0.9);
  cursor: pointer;
  font-size: 16px;
  font-weight: 900;
  color: #023c48;
}

.stepper-btn:hover {
  box-shadow: 0 10px 20px rgba(5, 93, 111, 0.12);
}

.stepper-input {
  height: 40px;
  border-radius: 12px;
  border: 1px solid rgba(5, 93, 111, 0.2);
  padding: 0 12px;
  outline: none;
  text-align: center;
  font-size: 14px;
}

.option-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
}

.option-grid.small {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.option {
  height: 40px;
  border-radius: 12px;
  border: 1px solid rgba(5, 93, 111, 0.18);
  background: rgba(255, 255, 255, 0.9);
  cursor: pointer;
  color: #023c48;
  font-weight: 800;
  transition: transform 0.15s ease, box-shadow 0.2s ease, background-color 0.2s ease;
}

.option:hover {
  transform: translateY(-1px);
  box-shadow: 0 10px 20px rgba(5, 93, 111, 0.12);
}

.option.active {
  background: linear-gradient(135deg, rgba(4, 144, 165, 0.18), rgba(6, 195, 182, 0.16));
  border-color: rgba(4, 144, 165, 0.35);
}

.extra-yn {
  margin-top: 12px;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.yn-label {
  font-size: 12px;
  color: rgba(2, 60, 72, 0.75);
  margin-bottom: 6px;
}

.yn-options {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.yn-btn {
  height: 38px;
  border-radius: 12px;
  border: 1px solid rgba(5, 93, 111, 0.18);
  background: rgba(255, 255, 255, 0.9);
  cursor: pointer;
  font-weight: 800;
  color: #023c48;
}

.yn-btn.active {
  background: linear-gradient(135deg, rgba(4, 144, 165, 0.18), rgba(6, 195, 182, 0.16));
  border-color: rgba(4, 144, 165, 0.35);
}

.tag-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.pill {
  height: 38px;
  padding: 0 16px;
  border-radius: 999px;
  border: 1px solid rgba(5, 93, 111, 0.28);
  background: rgba(255, 255, 255, 0.95);
  cursor: pointer;
  font-weight: 900;
  font-size: 13px;
  color: #023c48;
  transition: transform 0.15s ease, box-shadow 0.2s ease, background-color 0.2s ease;
}

.pill:hover {
  transform: translateY(-1px);
  box-shadow: 0 10px 20px rgba(5, 93, 111, 0.12);
}

.pill.active {
  background: rgba(7, 120, 68, 0.12);
  border-color: rgba(7, 120, 68, 0.35);
  color: #065f46;
}

.pill.other {
  background: rgba(255, 255, 255, 0.78);
}

.pref-grid {
  margin-top: 12px;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.pref-label {
  font-size: 12px;
  color: rgba(2, 60, 72, 0.75);
  margin-bottom: 6px;
}

.error {
  margin-top: 12px;
  padding: 10px 12px;
  border-radius: 12px;
  background: rgba(255, 77, 79, 0.12);
  border: 1px solid rgba(255, 77, 79, 0.25);
  color: #b42318;
  font-weight: 800;
}

.action-row {
  margin-top: 14px;
  display: flex;
  justify-content: flex-end;
}

.loading {
  margin-top: 14px;
  padding: 14px;
  border-radius: 14px;
  background: rgba(2, 60, 72, 0.06);
  border: 1px dashed rgba(5, 93, 111, 0.25);
}

.loading-title {
  font-weight: 900;
  color: #023c48;
}

.loading-sub {
  margin-top: 6px;
  font-size: 13px;
  color: rgba(2, 60, 72, 0.75);
}

.result-wrap {
  margin-top: 14px;
  padding: 14px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.85);
  border: 1px solid rgba(5, 93, 111, 0.12);
}

.result-title {
  font-weight: 900;
  font-size: 14px;
  color: #023c48;
}

.plan-list {
  margin-top: 12px;
  display: grid;
  gap: 12px;
}

.plan-card {
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.95);
  border: 1px solid rgba(5, 93, 111, 0.12);
  overflow: hidden;
}

.plan-card-title {
  padding: 10px 12px;
  font-weight: 900;
  font-size: 14px;
  color: #023c48;
  background: rgba(4, 144, 165, 0.08);
}

.plan-card-body {
  padding: 10px 12px;
}

.plan-warning {
  margin-top: 10px;
  padding: 10px 12px;
  border-radius: 10px;
  background: rgba(245, 158, 11, 0.1);
  border: 1px solid rgba(217, 119, 6, 0.22);
  color: #92400e;
  font-size: 13px;
}

.plan-warning-title {
  margin-bottom: 4px;
  font-weight: 900;
}

.plan-warning-text {
  line-height: 1.55;
}

.plan-empty {
  margin-top: 12px;
  padding: 18px 14px;
  border-radius: 12px;
  background: rgba(2, 60, 72, 0.05);
  color: rgba(2, 60, 72, 0.72);
  text-align: center;
  font-size: 13px;
}

.plan-summary {
  margin-bottom: 10px;
  color: rgba(2, 60, 72, 0.85);
  font-size: 13px;
  line-height: 1.7;
  white-space: pre-line;
}

.plan-mood {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin-bottom: 4px;
}

.plan-meta-label {
  color: rgba(2, 60, 72, 0.58);
  font-size: 12px;
  font-weight: 800;
}

.plan-mood-chip,
.keyword-chip {
  display: inline-flex;
  align-items: center;
  padding: 3px 9px;
  border-radius: 999px;
  background: rgba(4, 144, 165, 0.1);
  color: #056779;
  font-size: 12px;
  line-height: 1.4;
}

.day-tabs {
  display: flex;
  gap: 8px;
  margin: 12px -2px 8px;
  padding: 2px 2px 6px;
  overflow-x: auto;
  scrollbar-width: thin;
}

.day-tab {
  flex: 0 0 auto;
  min-width: 92px;
  padding: 8px 12px;
  border: 1px solid rgba(5, 93, 111, 0.16);
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.8);
  color: rgba(2, 60, 72, 0.72);
  text-align: left;
  cursor: pointer;
}

.day-tab span,
.day-tab small {
  display: block;
}

.day-tab span {
  font-size: 13px;
  font-weight: 800;
}

.day-tab small {
  margin-top: 2px;
  font-size: 11px;
  opacity: 0.72;
}

.day-tab.active {
  border-color: #0795a8;
  background: #e9fafc;
  color: #035b69;
  box-shadow: 0 5px 14px rgba(4, 144, 165, 0.12);
}

.day-panel {
  margin-top: 8px;
  padding: 10px 12px;
  border-radius: 11px;
  border: 1px solid rgba(4, 144, 165, 0.14);
  background: rgba(4, 144, 165, 0.05);
}

.day-panel-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.day-panel-date {
  color: #057386;
  font-size: 12px;
  font-weight: 800;
}

.day-panel-theme {
  margin-top: 2px;
  color: #023c48;
  font-size: 15px;
  font-weight: 900;
}

.day-panel-summary {
  max-width: 62%;
  color: rgba(2, 60, 72, 0.72);
  font-size: 12px;
  line-height: 1.5;
  text-align: right;
}

.plan-kv {
  display: grid;
  grid-template-columns: 70px 1fr;
  gap: 8px;
  font-size: 13px;
  color: rgba(2, 60, 72, 0.85);
  margin-bottom: 6px;
}

.plan-kv .k {
  color: rgba(2, 60, 72, 0.6);
  font-weight: 800;
}

.plan-subblock {
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px dashed rgba(5, 93, 111, 0.2);
}

.subblock-title {
  font-weight: 900;
  color: #023c48;
  margin-bottom: 6px;
  font-size: 13px;
}

.block-heading {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 4px;
}

.block-heading .subblock-title {
  margin-bottom: 0;
}

.block-period {
  display: inline-flex;
  align-items: center;
  padding: 3px 9px;
  border-radius: 999px;
  background: #0798a8;
  color: #ffffff;
  font-size: 12px;
  font-weight: 900;
}

.subblock-text {
  font-size: 13px;
  color: rgba(2, 60, 72, 0.82);
  margin: 4px 0;
  line-height: 1.65;
}

.inspiration-poi-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 8px;
  margin-top: 8px;
}

.inspiration-poi {
  padding: 8px;
  border-radius: 10px;
  background: rgba(2, 60, 72, 0.04);
}

.inspiration-poi.has-image {
  display: grid;
  grid-template-columns: 76px minmax(0, 1fr);
  gap: 10px;
  align-items: start;
}

.inspiration-poi-img {
  display: block;
  width: 76px;
  height: 58px;
  border-radius: 8px;
  object-fit: cover;
  background: rgba(2, 60, 72, 0.08);
}

.inspiration-poi-main {
  min-width: 0;
}

.inspiration-poi-title {
  color: #023c48;
  font-size: 13px;
  font-weight: 900;
  line-height: 1.4;
  overflow-wrap: break-word;
}

.inspiration-poi-desc {
  margin-top: 3px;
  color: rgba(2, 60, 72, 0.72);
  font-size: 12px;
  line-height: 1.55;
  overflow-wrap: break-word;
}

.keyword-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin-top: 8px;
}

.keyword-label {
  color: rgba(2, 60, 72, 0.58);
  font-size: 12px;
  font-weight: 800;
}

.cantonese-task {
  margin-top: 12px;
  padding: 10px 12px;
  border-radius: 10px;
  background: linear-gradient(135deg, rgba(4, 144, 165, 0.09), rgba(145, 233, 195, 0.14));
  border: 1px solid rgba(4, 144, 165, 0.16);
}

.cantonese-task-title {
  margin-bottom: 6px;
  color: #023c48;
  font-size: 13px;
  font-weight: 900;
}

.cantonese-task-row {
  display: grid;
  grid-template-columns: 72px minmax(0, 1fr);
  gap: 8px;
  margin-top: 4px;
  color: rgba(2, 60, 72, 0.82);
  font-size: 13px;
  line-height: 1.55;
}

.cantonese-task-label {
  color: rgba(2, 60, 72, 0.58);
}

.cantonese-task-phrase {
  color: #056779;
  font-size: 14px;
}

.plan-tips {
  margin: 4px 0 0;
  padding-left: 18px;
  color: rgba(2, 60, 72, 0.76);
  font-size: 12px;
  line-height: 1.65;
}

.inspiration-quota {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
  padding: 8px 11px;
  border: 1px solid rgba(4, 144, 165, 0.2);
  border-radius: 10px;
  background: rgba(4, 144, 165, 0.06);
  color: #075766;
  font-size: 12px;
  line-height: 1.45;
}

.inspiration-quota.exhausted {
  border-color: rgba(180, 105, 20, 0.28);
  background: rgba(245, 159, 0, 0.1);
  color: #8a500f;
}

.plan-error {
  margin-top: 12px;
  padding: 9px 12px;
  border-radius: 10px;
  background: rgba(220, 38, 38, 0.08);
  border: 1px solid rgba(220, 38, 38, 0.2);
  color: #b91c1c;
  font-size: 13px;
  line-height: 1.5;
}

.spot-row {
  display: grid;
  grid-template-columns: 1.4fr 0.9fr 0.9fr 0.8fr;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 12px;
  background: rgba(2, 60, 72, 0.04);
  margin-bottom: 8px;
  font-size: 12px;
  color: rgba(2, 60, 72, 0.82);
}

.spot-name {
  font-weight: 900;
  color: #023c48;
}

/* 弹窗通用 */
.modal-mask {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.38);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 18px;
  z-index: 50;
}

.modal {
  width: min(520px, 100%);
  border-radius: 14px;
  background: #fff;
  padding: 16px;
  box-shadow: 0 24px 50px rgba(0, 0, 0, 0.25);
}

.modal-title {
  font-weight: 900;
  color: #023c48;
  margin-bottom: 10px;
  font-size: 14px;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 12px;
}

/* =========================
 * 导游详情页
 * ========================= */

.detail-wrap {
  padding: 16px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.92);
  box-shadow: 0 10px 30px rgba(5, 93, 111, 0.1);
}

.detail-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
}

.detail-title {
  font-size: 16px;
  font-weight: 900;
  color: #000;
}

.detail-imgs {
  margin-top: 12px;
  display: grid;
  grid-template-columns: 1.6fr 1fr;
  gap: 10px;
}

.detail-img-left {
  position: relative;
}

.detail-main {
  width: 100%;
  height: 330px;
  object-fit: cover;
  background: rgba(2, 60, 72, 0.04);
  border-radius: 14px;
  display: block;
}

.detail-img-right {
  display: grid;
  grid-template-rows: 1fr 1fr;
  gap: 10px;
}

.detail-sub {
  width: 100%;
  height: 160px;
  object-fit: cover;
  background: rgba(2, 60, 72, 0.04);
  border-radius: 14px;
  display: block;
}

.anchor-bar {
  margin-top: 14px;
  display: flex;
  gap: 10px;
  padding: 10px;
  border-radius: 14px;
  background: rgba(2, 60, 72, 0.04);
  border: 1px solid rgba(5, 93, 111, 0.12);
}

.anchor {
  height: 36px;
  padding: 0 14px;
  border-radius: 999px;
  border: 1px solid rgba(5, 93, 111, 0.18);
  background: rgba(255, 255, 255, 0.9);
  cursor: pointer;
  font-weight: 900;
  color: #023c48;
}

.anchor.active {
  background: linear-gradient(135deg, rgba(4, 144, 165, 0.18), rgba(6, 195, 182, 0.16));
  border-color: rgba(4, 144, 165, 0.35);
}

.detail-sections {
  margin-top: 12px;
}

.detail-section {
  padding: 14px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.95);
  border: 1px solid rgba(5, 93, 111, 0.12);
  margin-top: 12px;
}

.sec-title {
  font-weight: 900;
  color: #023c48;
  margin-bottom: 8px;
  font-size: 14px;
}

.sec-text {
  color: rgba(2, 60, 72, 0.82);
  font-size: 13px;
  line-height: 1.65;
}

.sec-list {
  display: grid;
  gap: 8px;
}

.sec-li {
  display: grid;
  grid-template-columns: 90px 1fr;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 12px;
  background: rgba(2, 60, 72, 0.04);
}

.li-k {
  font-weight: 900;
  color: rgba(2, 60, 72, 0.7);
  font-size: 12px;
}

.li-v {
  color: rgba(2, 60, 72, 0.9);
  font-size: 13px;
}

.comment-summary {
  display: grid;
  grid-template-columns: 160px 1fr;
  gap: 14px;
  align-items: center;
  margin-bottom: 14px;
}

.avg {
  padding: 14px;
  border-radius: 14px;
  background: rgba(255, 183, 0, 0.12);
  border: 1px solid rgba(255, 183, 0, 0.25);
  text-align: center;
}

.avg-num {
  font-size: 28px;
  font-weight: 900;
  color: #b54708;
}

.avg-label {
  margin-top: 6px;
  font-size: 12px;
  color: rgba(2, 60, 72, 0.75);
}

.dist-row {
  display: grid;
  grid-template-columns: 110px 1fr 44px;
  gap: 10px;
  align-items: center;
  margin-bottom: 8px;
}

.dist-label {
  font-size: 12px;
  color: rgba(2, 60, 72, 0.75);
}

.bar {
  height: 10px;
  border-radius: 999px;
  background: rgba(2, 60, 72, 0.12);
  overflow: hidden;
}

.bar-inner {
  height: 100%;
  background: linear-gradient(135deg, #0490a5, #06c3b6);
}

.bar-inner.bad {
  background: linear-gradient(135deg, #ff4d4f, #ff7875);
}

.dist-num {
  font-size: 12px;
  color: rgba(2, 60, 72, 0.75);
  text-align: right;
}

.comment-list {
  display: grid;
  gap: 12px;
}

.comment {
  display: grid;
  grid-template-columns: 44px 1fr;
  gap: 10px;
  padding: 12px;
  border-radius: 14px;
  background: rgba(2, 60, 72, 0.03);
  border: 1px solid rgba(5, 93, 111, 0.08);
}

.avatar {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  object-fit: cover;
}

.comment-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.comment-user {
  font-weight: 900;
  color: #023c48;
  display: flex;
  align-items: baseline;
  gap: 10px;
}

.comment-user-name {
  font-size: 13px;
}

.comment-time {
  font-weight: 700;
  font-size: 12px;
  color: rgba(2, 60, 72, 0.65);
}

.comment-text {
  margin-top: 8px;
  font-size: 13px;
  color: rgba(2, 60, 72, 0.82);
  line-height: 1.6;
}

.comment-photos {
  margin-top: 10px;
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.comment-photo {
  width: 88px;
  height: 66px;
  border-radius: 12px;
  object-fit: cover;
}

/* 卡片操作区：查看详情 / 预约 */
.card-actions {
  margin-top: 10px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.primary-btn.sm,
.ghost-btn.sm {
  height: 34px;
  padding: 0 10px;
  border-radius: 10px;
  font-size: 13px;
}

/* 详情页预约条 */
.detail-book-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
  margin: 12px 0 16px;
  padding: 12px 16px;
  border-radius: 16px;
  background: linear-gradient(135deg, rgba(145, 233, 195, 0.22), rgba(77, 208, 225, 0.2));
  box-shadow: inset 0 0 0 1px rgba(77, 208, 225, 0.35);
}

.book-bar-left {
  display: flex;
  align-items: baseline;
  gap: 6px;
  color: #055d6f;
  font-size: 13px;
}

.book-bar-price {
  font-size: 24px;
  font-weight: 900;
  color: #d9480f;
}

.book-bar-unit,
.book-bar-score {
  color: rgba(2, 60, 72, 0.75);
  font-weight: 700;
}

.book-bar-dot {
  opacity: 0.45;
}

.book-bar-right {
  display: flex;
  align-items: center;
  gap: 10px;
}

/* 预约弹窗 */
.booking-modal {
  width: min(560px, 100%);
  max-height: calc(100vh - 60px);
  overflow-y: auto;
  background: #ffffff;
  border-radius: 20px;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.24);
  padding: 20px 22px 22px;
}

.booking-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}

.booking-title {
  font-size: 19px;
  font-weight: 900;
  color: #023c48;
}

.booking-close {
  width: 32px;
  height: 32px;
  border-radius: 10px;
  border: 1px solid rgba(5, 93, 111, 0.16);
  background: #ffffff;
  color: #055d6f;
  cursor: pointer;
  font-size: 15px;
  line-height: 1;
}

.booking-close:hover {
  background: rgba(5, 93, 111, 0.06);
}

.booking-summary {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px;
  border-radius: 14px;
  background: rgba(145, 233, 195, 0.14);
  margin-bottom: 16px;
}

.booking-cover {
  width: 76px;
  height: 58px;
  border-radius: 10px;
  object-fit: cover;
  flex-shrink: 0;
}

.booking-name {
  font-size: 15px;
  font-weight: 800;
  color: #023c48;
  line-height: 1.3;
}

.booking-meta {
  margin-top: 4px;
  font-size: 12px;
  color: rgba(2, 60, 72, 0.66);
}

.booking-form {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px 16px;
  align-content: start;
}

.booking-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.booking-field.full {
  grid-column: 1 / -1;
}

.booking-label {
  font-size: 13px;
  font-weight: 700;
  color: #055d6f;
  display: flex;
  align-items: center;
  gap: 6px;
}

.booking-label-tip {
  font-size: 12px;
  font-weight: 500;
  color: rgba(2, 60, 72, 0.5);
}

.booking-input {
  width: 100%;
  height: 40px;
  padding: 0 12px;
  border-radius: 12px;
  border: 1px solid rgba(5, 93, 111, 0.18);
  background: #fbfefe;
  color: #023c48;
  font-size: 14px;
  box-sizing: border-box;
  outline: none;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

textarea.booking-input {
  height: auto;
  padding: 10px 12px;
  resize: vertical;
  font-family: inherit;
}

.booking-input:focus {
  border-color: rgba(4, 144, 165, 0.55);
  box-shadow: 0 0 0 3px rgba(77, 208, 225, 0.18);
}

.booking-stepper {
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  max-width: 200px;
  height: 40px;
  padding: 0 8px 0 10px;
  border-radius: 12px;
  border: 1px solid rgba(5, 93, 111, 0.18);
  background: #fbfefe;
  box-sizing: border-box;
}

.step-btn {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  border: none;
  background: rgba(4, 144, 165, 0.12);
  color: #055d6f;
  font-size: 16px;
  font-weight: 900;
  line-height: 1;
  cursor: pointer;
  flex-shrink: 0;
}

.step-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.step-value {
  min-width: 28px;
  text-align: center;
  font-size: 16px;
  font-weight: 800;
  line-height: 1;
  color: #023c48;
}

.booking-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
  margin-top: 16px;
  padding-top: 14px;
  border-top: 1px dashed rgba(5, 93, 111, 0.18);
}

.booking-total {
  display: flex;
  align-items: baseline;
  gap: 8px;
  font-size: 14px;
  color: rgba(2, 60, 72, 0.75);
  font-weight: 700;
}

.booking-total-label {
  font-size: 14px;
}

.booking-total-num {
  font-size: 24px;
  font-weight: 900;
  color: #d9480f;
}

.booking-error {
  margin-top: 10px;
  padding: 8px 12px;
  border-radius: 10px;
  background: rgba(208, 48, 60, 0.1);
  color: #c92a2a;
  font-size: 13px;
}

.booking-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

@media (max-width: 560px) {
  .booking-form {
    grid-template-columns: 1fr;
  }

  .booking-footer {
    flex-direction: column;
    align-items: stretch;
  }

  .booking-actions {
    justify-content: flex-end;
  }
}

@media (max-width: 960px) {
  .guide-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .hero {
    grid-template-columns: 1fr;
  }

  .hero-img {
    height: 220px;
  }

  .field-row {
    grid-template-columns: 1fr;
  }

  .option-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .travel-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .option-grid.small {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .extra-yn {
    grid-template-columns: 1fr;
  }

  .pref-grid {
    grid-template-columns: 1fr;
  }

  .spot-row {
    grid-template-columns: 1fr;
  }

  .detail-imgs {
    grid-template-columns: 1fr;
  }

  .detail-main {
    height: 260px;
  }

  .detail-img-right {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-template-rows: none;
  }

  .detail-sub {
    height: 150px;
  }

  .comment-summary {
    grid-template-columns: 1fr;
  }

  .gallery-img {
    height: 120px;
  }
}

@media (max-width: 640px) {
  .feature-grid {
    grid-template-columns: 1fr;
  }

  .feature-section-head {
    align-items: flex-start;
  }

  .feature-card {
    grid-template-columns: 82px minmax(0, 1fr);
  }

  .feature-thumb {
    width: 82px;
  }

  .generation-panel {
    min-height: 168px;
    padding: 14px;
  }
}

@media (pointer: coarse) {
  .city-select,
  .input,
  .stepper-input {
    font-size: 16px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .plan-progress-fill,
  .generation-step {
    transition: none;
  }

  .generation-spinner {
    animation: none;
  }
}
</style>
