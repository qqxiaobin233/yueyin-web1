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
          <button class="primary-btn big" type="button" @click="goPlan">{{ t('attractions.customizeTrip') }}</button>
        </div>
      </div>

      <div class="section-block">
        <div class="block-title">{{ t('attractions.nearbyRecommend', { city: displayCity(selectedCity) }) }}</div>
        <div class="guide-grid">
          <div v-for="g in guideServices" :key="g.id" class="guide-card">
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
              <button class="primary-btn" type="button" @click="openGuideDetail(g)">{{ t('attractions.book') }}</button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 行程方案结果页（生成后跳转展示） -->
    <section v-else-if="currentView === 'plan-result'" class="section">
      <div class="plan-wrap">
        <div class="plan-title">{{ t('attractions.planTitle', { city: displayCity(selectedCity) }) }}</div>
        <div class="plan-subtitle">{{ t('attractions.planSubtitle', { count: itineraryPlans.length }) }}</div>

        <div class="step-actions">
          <button class="ghost-btn" type="button" @click="backToPlan">{{ t('attractions.backEdit') }}</button>
          <button class="primary-btn" type="button" @click="goHome">{{ t('attractions.backHome') }}</button>
        </div>

        <div v-if="isGenerating" class="loading">
          <div class="loading-title">{{ t('attractions.generatingTitle') }}</div>
          <div class="loading-sub">{{ t('attractions.generatingSub') }}</div>
        </div>

        <div v-else class="result-wrap">
          <div class="result-title">{{ t('attractions.generated') }}</div>

          <div v-if="!isVipActive" class="vip-lock">
            <div class="vip-plans">
              <div class="vip-plan" :class="{ selected: vipSelectedPlan === 'monthly' }" role="button" tabindex="0" @click="vipSelectedPlan = 'monthly'" @keydown.enter.prevent="vipSelectedPlan = 'monthly'">
                <div class="vip-plan-top">
                  <div class="vip-plan-price">￥15<span class="vip-plan-unit">{{ t('attractions.vip.month') }}</span></div>
                </div>
                <div class="vip-benefits">
                  <div class="vip-benefit">{{ t('vip.benefits.chatUnlimited') }}</div>
                  <div class="vip-benefit">{{ t('vip.benefits.tests') }}</div>
                  <div class="vip-benefit">{{ t('vip.benefits.report') }}</div>
                  <div class="vip-benefit">{{ t('vip.benefits.noAds') }}</div>
                  <div class="vip-benefit">{{ t('vip.benefits.customTrip') }}</div>
                </div>
              </div>

              <div class="vip-plan recommend" :class="{ selected: vipSelectedPlan === 'quarterly' }" role="button" tabindex="0" @click="vipSelectedPlan = 'quarterly'" @keydown.enter.prevent="vipSelectedPlan = 'quarterly'">
                <div class="vip-plan-top">
                  <div class="vip-plan-price">￥39<span class="vip-plan-unit">{{ t('attractions.vip.quarter') }}</span></div>
                  <div class="vip-badges">
                    <span class="vip-badge discount">{{ t('attractions.vip.discount87') }}</span>
                    <span class="vip-badge recommend">{{ t('attractions.vip.recommend') }}</span>
                  </div>
                </div>
                <div class="vip-plan-origin">{{ t('attractions.vip.origin45') }}</div>
                <div class="vip-benefits">
                  <div class="vip-benefit">{{ t('vip.benefits.chatUnlimited') }}</div>
                  <div class="vip-benefit">{{ t('vip.benefits.tests') }}</div>
                  <div class="vip-benefit">{{ t('vip.benefits.report') }}</div>
                  <div class="vip-benefit">{{ t('vip.benefits.noAds') }}</div>
                  <div class="vip-benefit">{{ t('vip.benefits.ip') }}</div>
                  <div class="vip-benefit">{{ t('vip.benefits.customTrip') }}</div>
                </div>
              </div>

              <div class="vip-plan" :class="{ selected: vipSelectedPlan === 'yearly' }" role="button" tabindex="0" @click="vipSelectedPlan = 'yearly'" @keydown.enter.prevent="vipSelectedPlan = 'yearly'">
                <div class="vip-plan-top">
                  <div class="vip-plan-price">￥128<span class="vip-plan-unit">{{ t('attractions.vip.year') }}</span></div>
                  <div class="vip-badges">
                    <span class="vip-badge discount">{{ t('attractions.vip.discount71') }}</span>
                  </div>
                </div>
                <div class="vip-plan-origin">{{ t('attractions.vip.origin180') }}</div>
                <div class="vip-benefits">
                  <div class="vip-benefit">{{ t('vip.benefits.chatUnlimited') }}</div>
                  <div class="vip-benefit">{{ t('vip.benefits.tests') }}</div>
                  <div class="vip-benefit">{{ t('vip.benefits.report') }}</div>
                  <div class="vip-benefit">{{ t('vip.benefits.noAds') }}</div>
                  <div class="vip-benefit">{{ t('vip.benefits.ip') }}</div>
                  <div class="vip-benefit">{{ t('vip.benefits.guide') }}</div>
                  <div class="vip-benefit">{{ t('vip.benefits.community') }}</div>
                  <div class="vip-benefit">{{ t('vip.benefits.customTrip') }}</div>
                </div>
              </div>
            </div>
            <button class="primary-btn big" type="button" @click="goVip">{{ t('attractions.vip.unlock') }}</button>
          </div>

          <div v-else class="plan-list">
            <div v-for="(p, idx) in itineraryPlans" :key="idx" class="plan-card">
              <div class="plan-card-title">{{ t('attractions.planCardTitle', { index: idx + 1 }) }}：{{ p.title || `${p.start} → ${p.end}` }}</div>
              <div class="plan-card-body">
                <div class="plan-kv"><span class="k">{{ t('attractions.kv.start') }}</span><span class="v">{{ p.start }}</span></div>
                <div class="plan-kv"><span class="k">{{ t('attractions.kv.end') }}</span><span class="v">{{ p.end }}</span></div>
                <div class="plan-kv"><span class="k">{{ t('attractions.kv.transport') }}</span><span class="v">{{ p.transport }}</span></div>
                <div class="plan-kv"><span class="k">{{ t('attractions.kv.meals') }}</span><span class="v">{{ p.mealsIncluded ? t('attractions.mealsIncluded') : t('attractions.mealsNotIncluded') }}</span></div>

                <div class="plan-subblock">
                  <div class="subblock-title">{{ t('attractions.sub.spots') }}</div>
                  <div v-for="(s, si) in p.spots" :key="si" class="spot-row">
                    <div class="spot-name">{{ s.name }}</div>
                    <div class="spot-time">{{ s.stay }}</div>
                    <div class="spot-ticket">{{ t('attractions.spot.ticket') }}：{{ s.ticketPrice }}</div>
                    <div class="spot-appoint">{{ t('attractions.spot.reservation') }}：{{ s.needReservation ? t('attractions.need') : t('attractions.noNeed') }}</div>
                  </div>
                </div>

                <div class="plan-subblock">
                  <div class="subblock-title">{{ t('attractions.sub.restaurants') }}</div>
                  <div class="subblock-text">{{ t('attractions.meal.main') }}：{{ p.mealRestaurants.main }}</div>
                  <div class="subblock-text">{{ t('attractions.meal.light') }}：{{ p.mealRestaurants.light }}</div>
                </div>

                <div class="plan-subblock">
                  <div class="subblock-title">{{ t('attractions.sub.highlights') }}</div>
                  <div class="subblock-text">{{ p.highlights }}</div>
                </div>

                <div class="plan-subblock">
                  <div class="subblock-title">{{ t('attractions.sub.notes') }}</div>
                  <div class="subblock-text">{{ p.notes }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 个性化定制行程页面 -->
    <section v-else-if="currentView === 'plan'" class="section">
      <div class="plan-wrap">
        <div class="plan-title">{{ t('attractions.customPlanTitle', { city: displayCity(selectedCity) }) }}</div>
        <div class="plan-subtitle">{{ t('attractions.customPlanSubtitle') }}</div>

        <div v-if="toastMsg" class="toast">{{ toastMsg }}</div>

        <div class="step-head">
          <div class="step-title">{{ t('attractions.stepTitle', { step: planStep, total: planTotalSteps }) }}</div>
          <div class="step-sub">{{ t('attractions.stepSub') }}</div>
        </div>

        <!-- Step 1：出行时间（具体日期 vs 月份+天数 二选一） -->
        <div v-if="planStep === 1" class="qa-block">
          <div class="qa-title">{{ t('attractions.step1.title') }}</div>

          <div v-if="timeAnswerMode !== 'month'" class="qa-content">
            <div class="field-row">
              <div class="field">
                <div class="field-label">{{ t('attractions.step1.startDate') }}</div>
                <input v-model="dateRange.start" class="input" type="date" :min="todayStr" @change="onDateRangeChanged" />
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

        <div class="step-actions">
          <button class="ghost-btn" type="button" :disabled="planStep === 1" @click="prevStep">{{ t('attractions.back') }}</button>
          <button
            v-if="planStep < planTotalSteps"
            class="primary-btn"
            type="button"
            @click="nextStep"
          >
            {{ t('attractions.next') }}
          </button>
          <button
            v-else
            class="primary-btn"
            type="button"
            :disabled="isGenerating"
            @click="onGenerate"
          >
            {{ isGenerating ? t('attractions.generating') : t('attractions.generate') }}
          </button>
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

        <div class="detail-imgs">
          <div class="detail-img-left">
            <img class="detail-main" :src="getGuideDetailMainImg(selectedCity)" :alt="t('attractions.guide.mainAlt', { city: displayCity(selectedCity) })" loading="lazy" />
            <button class="gallery-btn" type="button" @click="openGallery">
              <img class="gallery-icon" :src="galleryIcon" alt="gallery" @error="onGalleryIconError" />
            </button>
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
                <button class="primary-btn" type="button" @click="openGuideDetail(g)">{{ t('attractions.book') }}</button>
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

      <!-- 图库预览层 -->
      <div v-if="showGallery" class="modal-mask" @click.self="closeGallery">
        <div class="gallery-modal">
          <div class="gallery-head">
            <div class="gallery-title">{{ t('attractions.gallery.title') }}</div>
            <button class="ghost-btn" type="button" @click="closeGallery">{{ t('attractions.gallery.close') }}</button>
          </div>

          <div v-if="galleryLoading" class="gallery-empty">{{ t('attractions.gallery.loading') }}</div>
          <div v-else-if="!galleryImages.length" class="gallery-empty">{{ t('attractions.gallery.empty') }}</div>
          <template v-else>
            <div class="gallery-grid">
              <img v-for="img in galleryPageImages" :key="img" class="gallery-img" :src="img" alt="gallery" loading="lazy" />
            </div>
            <div class="gallery-actions">
              <button class="ghost-btn" type="button" :disabled="galleryPage === 1" @click="prevGallery">{{ t('attractions.gallery.prev') }}</button>
              <div class="gallery-page">{{ galleryPage }} / {{ galleryTotalPages }}</div>
              <button class="ghost-btn" type="button" :disabled="galleryPage === galleryTotalPages" @click="nextGallery">{{ t('attractions.gallery.next') }}</button>
            </div>
          </template>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import api from '@/api'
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
const galleryIcon = ref('/images/gallery_icon.png')

const onMapIconError = () => {
  if (mapIcon.value !== '/images/map_icon.svg') mapIcon.value = '/images/map_icon.svg'
}

const onGalleryIconError = () => {
  if (galleryIcon.value !== '/images/gallery_icon.svg') galleryIcon.value = '/images/gallery_icon.svg'
}

const getCitySceneryImg = (city) => `/images/${city}_风景图.jpg`
const getCityShortDesc = (city) => {
  const key = cityKeyMap[city]
  if (key) return t(`attractions.cityDesc.${key}`)
  return t('attractions.cityDescFallback')
}

const buildGuideServices = (city) => [
  { id: 1, category: 'default', title: t('attractions.guideService.title1', { city: displayCity(city) }), rating: 4.8, price: 299, maxPeople: 6, coverIndex: 1 },
  { id: 2, category: 'food', title: t('attractions.guideService.title2', { city: displayCity(city) }), rating: 4.6, price: 259, maxPeople: 4, coverIndex: 2 },
  { id: 3, category: 'culture', title: t('attractions.guideService.title3', { city: displayCity(city) }), rating: 4.5, price: 339, maxPeople: 8, coverIndex: 3 },
  { id: 4, category: 'family', title: t('attractions.guideService.title4', { city: displayCity(city) }), rating: 4.7, price: 219, maxPeople: 5, coverIndex: 4 }
]

const guideServices = computed(() => {
  locale.value
  return buildGuideServices(selectedCity.value)
})
const getGuideServiceCoverImg = (city, idx) => `/images/${city}_导游服务_${idx}.jpg`

const goHome = () => {
  router.push({ path: '/region-explore/attractions', query: { view: 'home', city: selectedCity.value } })
}

const goPlan = () => {
  router.push({ path: '/region-explore/attractions', query: { view: 'plan', city: selectedCity.value } })
}

const openGuideDetail = (guide) => {
  router.push({ path: '/region-explore/attractions', query: { view: 'guide-detail', city: selectedCity.value, guideId: String(guide.id) } })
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
    activeGuide.value = buildGuideServices(selectedCity.value).find((x) => x.id === idNum) || null
  },
  { immediate: true }
)

const getGuideDetailMainImg = (city) =>
  activeGuide.value ? getGuideServiceCoverImg(city, activeGuide.value.coverIndex) : `/images/${city}_导游详情_主图.jpg`

const getGuideDetailSubImg = (city, idx) =>
  activeGuide.value ? `/images/${city}_导游详情_${activeGuide.value.id}_副图_${idx}.jpg` : `/images/${city}_导游详情_副图_${idx}.jpg`

const onGuideSubImgError = (e, idx) => {
  const el = e?.target
  if (!el) return
  const fallback = `/images/${selectedCity.value}_导游详情_副图_${idx}.jpg`
  if (el.src && el.src.endsWith(fallback)) return
  el.src = fallback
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
      photos: ['/images/江门_评论_1_1.jpg', '/images/江门_评论_1_2.jpg', '/images/江门_评论_1_3.jpg'],
      text: t('attractions.guideComments.text2', { city: displayCity(city) })
    },
    {
      id: 3,
      user: t('attractions.guideComments.user3'),
      rating: 4.5,
      time: t('attractions.guideComments.time3'),
      avatar: '/images/avatar.png',
      photos: ['/images/江门_评论_2_1.jpg', '/images/江门_评论_2_2.jpg', '/images/江门_评论_2_3.jpg'],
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

const showGallery = ref(false)
const galleryLoading = ref(false)
const galleryImages = ref([])
const galleryPage = ref(1)
const galleryPerPage = 9

const galleryTotalPages = computed(() => Math.max(1, Math.ceil(galleryImages.value.length / galleryPerPage)))
const galleryPageImages = computed(() => galleryImages.value.slice((galleryPage.value - 1) * galleryPerPage, galleryPage.value * galleryPerPage))

const openGallery = () => {
  showGallery.value = true
  galleryLoading.value = true
  galleryPage.value = 1
  const city = selectedCity.value
  const id = activeGuide.value?.id
  const base = id ? `/images/${city}_导游详情_${id}_图库_` : `/images/${city}_导游详情_图库_`
  galleryImages.value = Array.from({ length: 12 }).map((_, i) => `${base}${i + 1}.jpg`)
  galleryLoading.value = false
}

const closeGallery = () => {
  showGallery.value = false
}

const prevGallery = () => {
  galleryPage.value = Math.max(1, galleryPage.value - 1)
}

const nextGallery = () => {
  galleryPage.value = Math.min(galleryTotalPages.value, galleryPage.value + 1)
}

const planStep = ref(1)
const planTotalSteps = 4

const timeAnswerMode = ref('date')
const dateRange = ref({ start: '', end: '' })
const monthPlan = ref({ month: new Date().getMonth() + 1, days: 0 })

const todayStr = computed(() => {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
})

const dateRangeEndMin = computed(() => dateRange.value.start || todayStr.value)
const dateRangeEndMax = computed(() => {
  if (!dateRange.value.start) return ''
  const d = new Date(dateRange.value.start)
  d.setDate(d.getDate() + 7)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
})

const onDateRangeChanged = () => {
  if (dateRange.value.start || dateRange.value.end) timeAnswerMode.value = 'date'
}

const switchToMonthMode = () => {
  timeAnswerMode.value = 'month'
  dateRange.value = { start: '', end: '' }
}

const switchToDateMode = () => {
  timeAnswerMode.value = 'date'
  monthPlan.value.days = 0
}

const normalizeDays = () => {
  if (typeof monthPlan.value.days !== 'number' || Number.isNaN(monthPlan.value.days)) monthPlan.value.days = 0
  monthPlan.value.days = Math.max(0, Math.floor(monthPlan.value.days))
}

const decDays = () => {
  normalizeDays()
  monthPlan.value.days = Math.max(0, monthPlan.value.days - 1)
}

const incDays = () => {
  normalizeDays()
  monthPlan.value.days = monthPlan.value.days + 1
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
const itineraryPlans = ref([])

const vipSelectedPlan = ref('quarterly')

let toastTimer = null

const showToast = (msg) => {
  toastMsg.value = msg
  if (toastTimer) window.clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => {
    toastMsg.value = ''
    toastTimer = null
  }, 2200)
}

const addDaysStr = (dateStr, days) => {
  const d = new Date(dateStr)
  d.setDate(d.getDate() + days)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

const validateStep = (step) => {
  if (step === 1) {
    if (timeAnswerMode.value === 'date') {
      const start = dateRange.value.start
      const end = dateRange.value.end
      if (!start || !end) return t('attractions.validation.fillDateOrMonth')
      if (start < todayStr.value) return t('attractions.validation.startNotBeforeToday')
      if (end < start) return t('attractions.validation.endNotBeforeStart')
      const maxEnd = addDaysStr(start, 7)
      if (end > maxEnd) return t('attractions.validation.endNotBeyond7')
    } else {
      normalizeDays()
      if (!monthPlan.value.month || monthPlan.value.month < 1 || monthPlan.value.month > 12) return t('attractions.validation.monthRange')
      if (monthPlan.value.days <= 0) return t('attractions.validation.daysPositive')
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
  planStep.value = Math.max(1, planStep.value - 1)
}

const isVipActive = computed(() => {
  const vip = storage.get('vipStatus')
  if (!vip || !vip.active) return false
  if (!vip.expiry) return false
  return Date.now() < vip.expiry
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

const getMockPlans = () => {
  const city = selectedCity.value
  const cityShown = displayCity(city)
  return [
    {
      title: t('attractions.mockPlans.p1.title', { city: cityShown }),
      start: t('attractions.mockPlans.p1.start', { city: cityShown }),
      end: t('attractions.mockPlans.p1.end', { city: cityShown }),
      transport: t('attractions.mockPlans.transport.metroWalk'),
      mealsIncluded: false,
      mealRestaurants: {
        main: t('attractions.mockPlans.restaurant.localMain'),
        light: t('attractions.mockPlans.restaurant.popularLight')
      },
      spots: [
        { name: t('attractions.mockPlans.spot.a'), stay: t('attractions.mockPlans.stay.h1_5'), needReservation: false, ticketPrice: '¥0-50' },
        { name: t('attractions.mockPlans.spot.b'), stay: t('attractions.mockPlans.stay.h2'), needReservation: false, ticketPrice: '¥0' },
        { name: t('attractions.mockPlans.spot.c'), stay: t('attractions.mockPlans.stay.h2'), needReservation: true, ticketPrice: '¥0-80' }
      ],
      highlights: t('attractions.mockPlans.p1.highlights'),
      notes: t('attractions.mockPlans.p1.notes')
    },
    {
      title: t('attractions.mockPlans.p2.title', { city: cityShown }),
      start: t('attractions.mockPlans.p2.start', { city: cityShown }),
      end: t('attractions.mockPlans.p2.end', { city: cityShown }),
      transport: t('attractions.mockPlans.transport.taxiWalk'),
      mealsIncluded: true,
      mealRestaurants: {
        main: t('attractions.mockPlans.restaurant.signatureMain'),
        light: t('attractions.mockPlans.restaurant.trendingLight')
      },
      spots: [
        { name: t('attractions.mockPlans.spot.d'), stay: t('attractions.mockPlans.stay.h2'), needReservation: false, ticketPrice: '¥0' },
        { name: t('attractions.mockPlans.spot.e'), stay: t('attractions.mockPlans.stay.h2_3'), needReservation: false, ticketPrice: '¥0' }
      ],
      highlights: t('attractions.mockPlans.p2.highlights'),
      notes: t('attractions.mockPlans.p2.notes')
    }
  ]
}

const generateItinerariesByDoubao = async (payload) => {
  const resp = await api.post('/api/doubao/itinerary', payload)
  if (Array.isArray(resp)) return resp
  if (resp && Array.isArray(resp.plans)) return resp.plans
  if (resp && Array.isArray(resp.data?.plans)) return resp.data.plans
  return []
}

const onGenerate = async () => {
  formError.value = ''
  savePlanDraft()

  const err = validateForm()
  if (err) {
    formError.value = err
    showToast(err)
    return
  }

  isGenerating.value = true
  itineraryPlans.value = []
  try {
    const payload = {
      city: selectedCity.value,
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
      envPref: envPref.value
    }

    let plans = []
    try {
      plans = await generateItinerariesByDoubao(payload)
    } catch (e) {
      plans = []
    }
    if (!plans.length) plans = getMockPlans()
    itineraryPlans.value = plans.slice(0, 3)
    savePlanResult()
    router.push({ path: '/region-explore/attractions', query: { view: 'plan-result', city: selectedCity.value } })
  } finally {
    isGenerating.value = false
  }
}

const backToPlan = () => {
  savePlanDraft()
  router.push({ path: '/region-explore/attractions', query: { view: 'plan', city: selectedCity.value, step: '4' } })
}

const goVip = () => {
  savePlanDraft()
  savePlanResult()
  router.push({ path: '/vip', query: { from: 'region-attractions', city: selectedCity.value, returnView: 'plan-result', plan: vipSelectedPlan.value } })
}

const getPlanDraftKey = (city) => `region-attractions:plan-draft:${city}`
const getPlanResultKey = (city) => `region-attractions:plan-result:${city}`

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
  if (draft.dateRange && typeof draft.dateRange === 'object') {
    dateRange.value = { start: draft.dateRange.start || '', end: draft.dateRange.end || '' }
  }
  if (draft.monthPlan && typeof draft.monthPlan === 'object') {
    const m = Number(draft.monthPlan.month)
    const d = Number(draft.monthPlan.days)
    monthPlan.value = {
      month: Number.isFinite(m) && m >= 1 && m <= 12 ? m : new Date().getMonth() + 1,
      days: Number.isFinite(d) && d >= 0 ? d : 0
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
    city: selectedCity.value,
    plans: Array.isArray(itineraryPlans.value) ? itineraryPlans.value : [],
    savedAt: Date.now()
  })
}

const restorePlanResult = () => {
  const data = storage.get(getPlanResultKey(selectedCity.value))
  if (!data || !Array.isArray(data.plans) || !data.plans.length) return
  itineraryPlans.value = data.plans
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
    if (currentView.value === 'plan') savePlanDraft()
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

.block-title {
  font-size: 16px;
  font-weight: 900;
  color: #023c48;
  margin: 10px 2px;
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

.plan-wrap {
  padding: 16px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.92);
  box-shadow: 0 10px 30px rgba(5, 93, 111, 0.1);
}

.plan-title {
  font-size: 18px;
  font-weight: 900;
  color: #023c48;
}

.plan-subtitle {
  margin-top: 6px;
  font-size: 13px;
  color: rgba(2, 60, 72, 0.75);
}

.qa-block {
  margin-top: 14px;
  padding: 14px;
  border-radius: 14px;
  background: rgba(4, 144, 165, 0.06);
  border: 1px solid rgba(5, 93, 111, 0.12);
}

.qa-title {
  font-weight: 900;
  color: #023c48;
  margin-bottom: 10px;
  font-size: 16px;
}

.qa-desc {
  margin-top: -4px;
  margin-bottom: 10px;
  font-size: 13px;
  color: rgba(2, 60, 72, 0.75);
}

.step-head {
  margin-top: 12px;
  padding: 12px 14px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.75);
  border: 1px solid rgba(5, 93, 111, 0.12);
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
}

.step-title {
  font-weight: 900;
  color: #023c48;
  font-size: 14px;
}

.toast {
  position: sticky;
  top: 10px;
  z-index: 2;
  margin-top: 10px;
  padding: 10px 12px;
  border-radius: 12px;
  background: rgba(255, 183, 0, 0.16);
  border: 1px solid rgba(255, 183, 0, 0.28);
  color: rgba(2, 60, 72, 0.9);
  font-size: 13px;
  font-weight: 800;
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
  display: flex;
  justify-content: space-between;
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

.field-label {
  font-size: 12px;
  color: rgba(2, 60, 72, 0.75);
  margin-bottom: 6px;
}

.input {
  width: 100%;
  height: 40px;
  padding: 0 12px;
  border-radius: 12px;
  border: 1px solid rgba(5, 93, 111, 0.2);
  outline: none;
  background: #fff;
  box-sizing: border-box;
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

.vip-lock {
  margin-top: 10px;
  padding: 14px;
  border-radius: 14px;
  background: linear-gradient(135deg, rgba(255, 183, 0, 0.14), rgba(255, 107, 107, 0.1));
  border: 1px solid rgba(255, 183, 0, 0.25);
}

.vip-price {
  font-weight: 900;
  color: #023c48;
  margin-bottom: 10px;
}

.vip-price-strong {
  font-size: 18px;
  color: #b54708;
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

.subblock-text {
  font-size: 13px;
  color: rgba(2, 60, 72, 0.82);
  margin: 4px 0;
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

.gallery-btn {
  position: absolute;
  right: 10px;
  bottom: 10px;
  width: 44px;
  height: 44px;
  border-radius: 14px;
  border: 1px solid rgba(255, 255, 255, 0.35);
  background: rgba(0, 0, 0, 0.35);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.gallery-icon {
  width: 22px;
  height: 22px;
}

.gallery-btn:hover {
  background: rgba(0, 0, 0, 0.48);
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

/* 图库 */
.gallery-modal {
  width: min(920px, 100%);
  border-radius: 14px;
  background: #fff;
  padding: 14px;
  box-shadow: 0 24px 50px rgba(0, 0, 0, 0.25);
}

.gallery-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}

.gallery-title {
  font-weight: 900;
  color: #023c48;
  font-size: 14px;
}

.gallery-empty {
  padding: 26px 12px;
  text-align: center;
  color: rgba(2, 60, 72, 0.75);
  font-size: 13px;
}

.gallery-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
  max-height: min(70vh, 560px);
  overflow: auto;
  padding-right: 4px;
}

.gallery-img {
  width: 100%;
  height: 160px;
  border-radius: 14px;
  object-fit: cover;
  display: block;
}

.gallery-actions {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  margin-top: 12px;
}

.gallery-page {
  font-weight: 900;
  color: rgba(2, 60, 72, 0.75);
  font-size: clamp(14px, 2.2vw, 22px);
  line-height: 1;
}

.vip-plans {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  margin: 10px 0 12px;
}

.vip-plan {
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.8);
  border: 1px solid rgba(255, 183, 0, 0.25);
  padding: 12px;
  cursor: pointer;
  transition: transform 0.15s ease, box-shadow 0.2s ease, border-color 0.2s ease;
}

.vip-plan:hover {
  transform: translateY(-1px);
}

.vip-plan.selected {
  border-color: rgba(4, 144, 165, 0.6);
  box-shadow: 0 14px 26px rgba(4, 144, 165, 0.18);
  background: rgba(255, 255, 255, 0.92);
}

.vip-plan.recommend {
  border-color: rgba(255, 107, 107, 0.35);
  box-shadow: 0 10px 24px rgba(255, 107, 107, 0.12);
}

.vip-plan-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.vip-plan-price {
  font-weight: 900;
  font-size: 22px;
  color: #023c48;
}

.vip-plan-unit {
  font-size: 13px;
  font-weight: 800;
  color: rgba(2, 60, 72, 0.7);
  margin-left: 4px;
}

.vip-badges {
  display: flex;
  align-items: center;
  gap: 8px;
}

.vip-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 22px;
  padding: 0 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 900;
}

.vip-badge.discount {
  background: rgba(255, 107, 107, 0.16);
  color: #b54708;
}

.vip-badge.recommend {
  background: rgba(4, 144, 165, 0.12);
  color: #023c48;
}

.vip-plan-origin {
  margin-top: 6px;
  font-size: 12px;
  color: rgba(2, 60, 72, 0.55);
  text-decoration: line-through;
}

.vip-benefits {
  margin-top: 10px;
  display: grid;
  gap: 8px;
}

.vip-benefit {
  position: relative;
  padding-left: 18px;
  font-size: 13px;
  color: rgba(2, 60, 72, 0.85);
  font-weight: 800;
}

.vip-benefit::before {
  content: '✓';
  position: absolute;
  left: 0;
  top: 0;
  color: rgba(4, 144, 165, 0.9);
  font-weight: 900;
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

  .vip-plans {
    grid-template-columns: 1fr;
  }

  .comment-summary {
    grid-template-columns: 1fr;
  }

  .gallery-img {
    height: 120px;
  }
}
</style>
