    // ==========================================
    // 8. Event Listeners & Init
    // ==========================================
    const AUTOSAVE_KEY = 'sanghanga_mvp_autosave_v2';
    let autoSaveTimer = null;

    function serializeGameState() {
      return {
        app: 'SANGHANGA_LIFE_MVP',
        version: 2,
        savedAt: new Date().toISOString(),
        state: {
          ...state,
          date: state.date instanceof Date && !Number.isNaN(state.date.getTime())
            ? state.date.toISOString()
            : new Date().toISOString()
        }
      };
    }

    function saveAutoStateNow() {
      try {
        if (!state || !Array.isArray(state.stocks)) return;
        localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(serializeGameState()));
      } catch (e) {
        // localStorage 용량 초과/비공개 모드 등은 조용히 무시
      }
    }

    function scheduleAutoSave() {
      if (autoSaveTimer) clearTimeout(autoSaveTimer);
      autoSaveTimer = setTimeout(saveAutoStateNow, 250);
    }

    function hydrateGameState(parsed) {
      const raw = (parsed && parsed.app === 'SANGHANGA_LIFE_MVP' && parsed.state)
        ? parsed.state
        : (parsed && typeof parsed.day === 'number' && Array.isArray(parsed.stocks) ? parsed : null);
      if (!raw || !Number.isFinite(raw.day) || !Array.isArray(raw.stocks)) {
        throw new Error('Invalid save format');
      }

      const base = createInitialState();
      const parsedDate = raw.date ? new Date(raw.date) : base.date;
      const safeDate = Number.isNaN(parsedDate.getTime()) ? base.date : parsedDate;

      const removedSet = new Set(Array.isArray(raw.removedStockIds) ? raw.removedStockIds : []);
      const savedStockMap = new Map();
      raw.stocks.forEach(s => { if (s && s.id) savedStockMap.set(s.id, s); });
      const hydratedStocks = base.stocks.filter(bs => !removedSet.has(bs.id)).map(bs => {
        const ss = savedStockMap.get(bs.id);
        if (!ss) return bs;
        const minP = isDelistableMarket(bs.market) ? 1 : 10;
        const safePrice = Number.isFinite(ss.price) && ss.price >= minP ? ss.price : bs.price;
        const safePrev = Number.isFinite(ss.prevPrice) && ss.prevPrice >= minP ? ss.prevPrice : safePrice;
        const safeHist = Array.isArray(ss.history) && ss.history.length > 0
          ? ss.history.filter(v => Number.isFinite(v) && v >= minP)
          : [safePrice];
        const safeShares = ss.totalShares === null
          ? null
          : (Number.isFinite(ss.totalShares) && ss.totalShares > 0 ? ss.totalShares : bs.totalShares);
        return {
          ...bs,
          price: safePrice,
          prevPrice: safePrev,
          history: safeHist.length > 0 ? safeHist : [safePrice],
          totalShares: safeShares,
          monthlyRev: Number.isFinite(ss.monthlyRev) && ss.monthlyRev > 0 ? ss.monthlyRev : bs.monthlyRev,
          corpCash: Number.isFinite(ss.corpCash) && ss.corpCash > 0 ? ss.corpCash : bs.corpCash,
          synergyBonus: Number.isFinite(ss.synergyBonus) ? ss.synergyBonus : bs.synergyBonus,
          mergedCount: Number.isFinite(ss.mergedCount) && ss.mergedCount >= 0 ? Math.floor(ss.mergedCount) : bs.mergedCount,
          delistWarning: !!ss.delistWarning,
          flash: null
        };
      });

      const baseIds = new Set(base.stocks.map(b => b.id));
      for (const ss of raw.stocks) {
        if (!ss || !ss.id || baseIds.has(ss.id) || !ss.isIpo) continue;
        if (hydratedStocks.length >= MAX_STOCKS) break;
        if (!IPO_MARKETS.includes(ss.market) || !SECTORS[ss.sector]) continue;
        const safePrice = Number.isFinite(ss.price) && ss.price >= 1 ? ss.price : 10000;
        const safePrev = Number.isFinite(ss.prevPrice) && ss.prevPrice >= 1 ? ss.prevPrice : safePrice;
        const safeHist = Array.isArray(ss.history) && ss.history.length > 0
          ? ss.history.filter(v => Number.isFinite(v) && v >= 1)
          : [safePrice];
        const safeShares = Number.isFinite(ss.totalShares) && ss.totalShares > 0 ? ss.totalShares : 10000000;
        hydratedStocks.push({
          id: String(ss.id),
          ticker: String(ss.ticker || 'IPO').slice(0, 12),
          name: String(ss.name || '신규상장').slice(0, 40),
          market: ss.market,
          sector: ss.sector,
          basePrice: Number.isFinite(ss.basePrice) && ss.basePrice >= 1 ? ss.basePrice : safePrice,
          price: safePrice,
          prevPrice: safePrev,
          history: safeHist.length > 0 ? safeHist : [safePrice],
          totalShares: safeShares,
          vol: Number.isFinite(ss.vol) && ss.vol > 0 ? ss.vol : 0.045,
          rateSens: Number.isFinite(ss.rateSens) ? ss.rateSens : 0,
          fxSens: Number.isFinite(ss.fxSens) ? ss.fxSens : 0,
          flash: null,
          isIpo: true,
          ipoDay: Number.isFinite(ss.ipoDay) ? Math.max(1, Math.floor(ss.ipoDay)) : 1,
          monthlyRev: Number.isFinite(ss.monthlyRev) && ss.monthlyRev > 0 ? ss.monthlyRev : Math.max(1000000, Math.round(safePrice * safeShares * 0.006)),
          corpCash: Number.isFinite(ss.corpCash) && ss.corpCash > 0 ? ss.corpCash : Math.max(2000000, Math.round(safePrice * safeShares * 0.02)),
          synergyBonus: Number.isFinite(ss.synergyBonus) ? ss.synergyBonus : 0,
          mergedCount: Number.isFinite(ss.mergedCount) && ss.mergedCount >= 0 ? Math.floor(ss.mergedCount) : 0,
          delistWarning: !!ss.delistWarning
        });
      }

      const savedReMap = new Map();
      if (Array.isArray(raw.realEstate)) {
        raw.realEstate.forEach(l => {
          if (l && l.id) {
            const mappedId = l.id === 're_kr' ? 're_kr_gangnam' : l.id;
            savedReMap.set(mappedId, l);
          }
        });
      }
      const hydratedRe = base.realEstate.map(bl => {
        const sl = savedReMap.get(bl.id);
        if (!sl) return bl;
        const sb = sl.buildings && typeof sl.buildings === 'object' ? sl.buildings : {};
        const merged = {
          ...bl,
          price: Number.isFinite(sl.price) && sl.price >= 1000000 ? sl.price : bl.price,
          prevPrice: Number.isFinite(sl.prevPrice) && sl.prevPrice >= 1000000 ? sl.prevPrice : bl.price,
          owned: Number.isFinite(sl.owned) && sl.owned >= 0 ? Math.floor(sl.owned) : 0,
          avgPrice: Number.isFinite(sl.avgPrice) && sl.avgPrice >= 0 ? sl.avgPrice : 0,
          cropStockId: bl.category === 'FARM' ? (typeof sl.cropStockId === 'string' ? sl.cropStockId : bl.cropStockId) : undefined,
          cropAlloc: bl.category === 'FARM' ? (Array.isArray(sl.cropAlloc) ? sl.cropAlloc.map(a => ({ stockId: String(a?.stockId || ''), units: Math.max(0, Math.floor(Number(a?.units) || 0)) })) : bl.cropAlloc) : undefined,
          prepMonths: bl.category === 'FARM' ? (Number.isFinite(sl.prepMonths) && sl.prepMonths >= 0 ? Math.floor(sl.prepMonths) : 0) : undefined,
          buildings: bl.category === 'CITY' ? {
            large: Number.isFinite(sb.large) && sb.large >= 0 ? Math.floor(sb.large) : 0,
            landmark: Number.isFinite(sb.landmark) && sb.landmark >= 0 ? Math.floor(sb.landmark) : 0,
            mega: Number.isFinite(sb.mega) && sb.mega >= 0 ? Math.floor(sb.mega) : 0
          } : undefined
        };
        if (merged.category === 'FARM' && typeof syncFarmAlloc === 'function') {
          syncFarmAlloc(merged);
        }
        return merged;
      });

      const hydratedSectors = { ...base.sectors };
      if (raw.sectors && typeof raw.sectors === 'object') {
        Object.keys(hydratedSectors).forEach(k => {
          if (raw.sectors[k] && typeof raw.sectors[k].cycle === 'number' && Number.isFinite(raw.sectors[k].cycle)) {
            const rs = raw.sectors[k];
            hydratedSectors[k] = {
              ...hydratedSectors[k],
              cycle: Math.max(-1, Math.min(1, rs.cycle)),
              cycleScore: Number.isFinite(rs.cycleScore) ? Math.max(-1, Math.min(1, rs.cycleScore)) : rs.cycle * 0.5,
              wavePhase: Number.isFinite(rs.wavePhase) ? rs.wavePhase : hydratedSectors[k].wavePhase,
              waveSpeed: Number.isFinite(rs.waveSpeed) && rs.waveSpeed > 0 ? rs.waveSpeed : hydratedSectors[k].waveSpeed
            };
          }
        });
      }

      const validStockIds = new Set(hydratedStocks.map(s => s.id));
      const safeHoldings = {};
      if (raw.holdings && typeof raw.holdings === 'object' && !Array.isArray(raw.holdings)) {
        for (const [k, v] of Object.entries(raw.holdings)) {
          if (!validStockIds.has(k) || !v || typeof v !== 'object') continue;
          const q = Math.floor(Number(v.qty));
          const ap = Number(v.avgPrice);
          if (Number.isFinite(q) && q > 0 && Number.isFinite(ap) && ap >= 0) {
            safeHoldings[k] = { qty: q, avgPrice: Math.round(ap) };
          }
        }
      }
      const safeLimitOrders = Array.isArray(raw.limitOrders)
        ? raw.limitOrders.filter(o => o && validStockIds.has(o.stockId) && (o.side === 'BUY' || o.side === 'SELL') && Number.isFinite(o.qty) && o.qty > 0 && Number.isFinite(o.targetPrice) && o.targetPrice > 0)
        : [];
      const safePositions = Array.isArray(raw.positions)
        ? raw.positions.filter(p => p && validStockIds.has(p.stockId) && (p.side === 'LONG' || p.side === 'SHORT') && Number.isFinite(p.margin) && p.margin > 0 && Number.isFinite(p.qty) && p.qty > 0 && Number.isFinite(p.entryPrice) && p.entryPrice > 0)
        : [];
      const safeMemos = { ...base.memos };
      if (raw.memos && typeof raw.memos === 'object' && !Array.isArray(raw.memos)) {
        for (const [k, v] of Object.entries(raw.memos)) {
          if (k !== '__proto__' && k !== 'constructor' && k !== 'prototype' && typeof v === 'string') {
            safeMemos[k] = v.slice(0, 500);
          }
        }
      }
      const safeFlexCounts = {};
      if (raw.flexStats && raw.flexStats.counts && typeof raw.flexStats.counts === 'object' && !Array.isArray(raw.flexStats.counts)) {
        for (const [k, v] of Object.entries(raw.flexStats.counts)) {
          if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
          const n = Math.floor(Number(v));
          if (Number.isFinite(n) && n > 0) safeFlexCounts[k] = n;
        }
      }

      const nextState = {
        ...base,
        day: Math.max(1, Math.floor(raw.day)),
        date: safeDate,
        cash: Number.isFinite(raw.cash) && raw.cash >= 0 ? Math.round(raw.cash) : base.cash,
        loan: Number.isFinite(raw.loan) && raw.loan >= 0 ? Math.round(raw.loan) : base.loan,
        prevNetWorth: Number.isFinite(raw.prevNetWorth) ? raw.prevNetWorth : 0,
        oracleTokens: Number.isFinite(raw.oracleTokens) && raw.oracleTokens >= 0 ? Math.floor(raw.oracleTokens) : base.oracleTokens,
        oracleRevealed: !!raw.oracleRevealed,
        selectedStockId: typeof raw.selectedStockId === 'string' ? raw.selectedStockId : base.selectedStockId,
        macro: (raw.macro && typeof raw.macro === 'object')
          ? {
              rate: Number.isFinite(raw.macro.rate) ? raw.macro.rate : base.macro.rate,
              fx: Number.isFinite(raw.macro.fx) ? raw.macro.fx : base.macro.fx
            }
          : base.macro,
        sectors: hydratedSectors,
        stocks: hydratedStocks,
        realEstate: hydratedRe,
        holdings: safeHoldings,
        limitOrders: safeLimitOrders,
        positions: safePositions,
        removedStockIds: [...removedSet],
        activeStories: Array.isArray(raw.activeStories) ? raw.activeStories : [],
        news: Array.isArray(raw.news) ? raw.news.slice(0, 30) : base.news,
        oracleNotes: Array.isArray(raw.oracleNotes) ? raw.oracleNotes.slice(0, 30) : [],
        ownedShopItems: Array.isArray(raw.ownedShopItems) ? [...new Set(raw.ownedShopItems.filter(id => SHOP_ITEMS.some(it => it.id === id)))] : [],
        favorites: Array.isArray(raw.favorites) ? raw.favorites.filter(id => validStockIds.has(id)) : base.favorites,
        lottoPicked: Array.isArray(raw.lottoPicked) ? raw.lottoPicked : [],
        futureEventQueue: (raw.futureEventQueue && typeof raw.futureEventQueue === 'object' && !Array.isArray(raw.futureEventQueue)) ? raw.futureEventQueue : {},
        megaRadarResult: (raw.megaRadarResult && typeof raw.megaRadarResult === 'object') ? raw.megaRadarResult : null,
        stockMomentum: (raw.stockMomentum && typeof raw.stockMomentum === 'object' && !Array.isArray(raw.stockMomentum)) ? raw.stockMomentum : {},
        sectorCycleDays: (raw.sectorCycleDays && typeof raw.sectorCycleDays === 'object' && !Array.isArray(raw.sectorCycleDays)) ? raw.sectorCycleDays : {},
        memos: safeMemos,
        cosmicStage: Number.isFinite(raw.cosmicStage) ? Math.max(0, Math.min(COSMIC_PROJECTS.length, Math.floor(raw.cosmicStage))) : 0,
        gateStage: Number.isFinite(raw.gateStage) ? Math.max(0, Math.min(GATE_PROJECTS.length, Math.floor(raw.gateStage))) : 0,
        cosmicRaidDay: Number.isFinite(raw.cosmicRaidDay) && raw.cosmicRaidDay >= 0 ? Math.floor(raw.cosmicRaidDay) : 0,
        gateRaidDay: Number.isFinite(raw.gateRaidDay) && raw.gateRaidDay >= 0 ? Math.floor(raw.gateRaidDay) : 0,
        gambleTab: ['DICE', 'GACHA'].includes(raw.gambleTab) ? raw.gambleTab : 'DICE',
        qtyBasis: ['BUY', 'SELL'].includes(raw.qtyBasis) ? raw.qtyBasis : 'BUY',
        gachaMedals: Array.isArray(raw.gachaMedals) ? [...new Set(raw.gachaMedals)] : [],
        gachaHistory: Array.isArray(raw.gachaHistory) ? raw.gachaHistory.slice(0, 12) : [],
        flexStats: {
          bioAge: Number.isFinite(raw.flexStats?.bioAge) ? Math.max(1, Math.floor(raw.flexStats.bioAge)) : 30,
          totalSpent: Number.isFinite(raw.flexStats?.totalSpent) && raw.flexStats.totalSpent >= 0 ? raw.flexStats.totalSpent : 0,
          counts: safeFlexCounts
        }
      };

      if (!nextState.stocks.some(s => s.id === nextState.selectedStockId)) {
        nextState.selectedStockId = 'k1';
      }
      const isValidUp = u => u && typeof u.kind === 'string' && (u.kind === 'NONE' || (u.ev && typeof u.ev.title === 'string'));
      const validUps = Array.isArray(raw.upcomingEvents) ? raw.upcomingEvents.filter(isValidUp) : [];
      if (validUps.length > 0) {
        nextState.upcomingEvents = validUps;
        nextState.upcomingEvent = validUps[0];
      } else if (isValidUp(raw.upcomingEvent)) {
        nextState.upcomingEvents = [raw.upcomingEvent];
        nextState.upcomingEvent = raw.upcomingEvent;
      } else {
        nextState.upcomingEvents = prepareNextDayEvents(nextState.day + 1);
        nextState.upcomingEvent = nextState.upcomingEvents[0] || null;
      }
      return nextState;
    }


    function bindEvents() {
      document.getElementById('btn-next-day').addEventListener('click', () => advanceDays(1));
      document.getElementById('btn-next-3days').addEventListener('click', () => advanceDays(3));
      document.getElementById('btn-next-week').addEventListener('click', () => advanceDays(6));

      document.getElementById('btn-autoplay').addEventListener('click', (e) => {
        const btn = e.currentTarget;
        if (autoplayTimer) {
          clearInterval(autoplayTimer);
          autoplayTimer = null;
          btn.textContent = '▶ 자동';
          btn.classList.remove('bg-emerald-600', 'text-white', 'border-emerald-500');
        } else {
          autoplayTimer = setInterval(() => advanceDays(1), 1600);
          btn.textContent = '⏸ 일시정지';
          btn.classList.add('bg-emerald-600', 'text-white', 'border-emerald-500');
        }
      });

      document.getElementById('btn-sound').addEventListener('click', (e) => {
        const isMuted = SoundFX.toggleMute();
        e.currentTarget.textContent = isMuted ? '🔇' : '🔊';
      });

      function syncUiControlsToState() {
        syncMarketFilterStyles();
        syncSectorFilterStyles();
        const stockSearch = document.getElementById('stock-search');
        if (stockSearch) stockSearch.value = state.searchQuery || '';
        const reSearch = document.getElementById('re-search');
        if (reSearch) reSearch.value = state.reSearchQuery || '';
        syncRightTabStyles();
        renderLottoGrid();
      }

      document.getElementById('btn-save-file').addEventListener('click', () => {
        try {
          saveAutoStateNow();
          const payload = serializeGameState();
          const jsonStr = JSON.stringify(payload, null, 2);
          const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          const dStr = `${state.date.getFullYear()}${String(state.date.getMonth() + 1).padStart(2, '0')}${String(state.date.getDate()).padStart(2, '0')}`;
          a.href = url;
          a.download = `상한가라이프_${state.day}개월차_${dStr}.json`;
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 1000);
          SoundFX.buy();
          showToast(`💾 ${state.day}개월차 세이브 파일이 다운로드되었습니다! (자동저장 동기화 완료)`, 'buy');
        } catch (err) {
          console.error(err);
          SoundFX.error();
          showToast('세이브 파일 생성 중 오류가 발생했습니다.', 'warn');
        }
      });

      const loadInputEl = document.getElementById('input-load-save');
      document.getElementById('btn-load-file').addEventListener('click', () => {
        loadInputEl.value = '';
        loadInputEl.click();
      });

      loadInputEl.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const parsed = JSON.parse(String(reader.result || ''));
            const nextState = hydrateGameState(parsed);

            if (autoplayTimer) {
              clearInterval(autoplayTimer);
              autoplayTimer = null;
              const ab = document.getElementById('btn-autoplay');
              if (ab) {
                ab.textContent = '▶ 자동';
                ab.classList.remove('bg-emerald-600', 'text-white', 'border-emerald-500');
              }
            }

            state = nextState;
            saveFavorites();
            saveMemos();
            saveAutoStateNow();
            const limitInput = document.getElementById('input-limit-price');
            if (limitInput) delete limitInput.dataset.userEdited;
            syncUiControlsToState();
            renderAll();
            SoundFX.buy();
            showToast(`📂 ${state.day}개월차 세이브 파일을 성공적으로 불러왔습니다!`, 'info');
          } catch (err) {
            console.error('Save load error:', err);
            SoundFX.error();
            showToast(`불러오기 실패: ${err && err.message ? err.message : '올바른 JSON 파일인지 확인해 주세요.'}`, 'warn');
          } finally {
            loadInputEl.value = '';
          }
        };
        reader.onerror = () => {
          SoundFX.error();
          showToast('파일을 읽는 중 오류가 발생했습니다.', 'warn');
          loadInputEl.value = '';
        };
        reader.readAsText(file, 'utf-8');
      });

      document.getElementById('btn-reset-modal').addEventListener('click', () => {
        if (autoplayTimer) {
          clearInterval(autoplayTimer);
          autoplayTimer = null;
          const ab = document.getElementById('btn-autoplay');
          if (ab) {
            ab.textContent = '▶ 자동';
            ab.classList.remove('bg-emerald-600', 'text-white', 'border-emerald-500');
          }
        }
        const nw = calcNetWorth();
        const ret = ((nw / INITIAL_CASH) * 100).toFixed(2);
        document.getElementById('modal-body').innerHTML = `
          <p>현재 <strong>${state.day}개월차</strong>까지의 성과를 정산하고 새 회차를 시작할까요?</p>
          <div class="bg-bg border border-border rounded-lg p-3 space-y-1 text-xs">
            <div class="flex justify-between"><span class="text-gray-400">최종 순자산</span><strong class="text-white tabular-nums">${formatKRW(nw)}</strong></div>
            <div class="flex justify-between"><span class="text-gray-400">초기 대출금 대비 수익률</span><strong class="${nw > 0 ? 'text-red-400' : nw < 0 ? 'text-blue-400' : 'text-gray-300'} tabular-nums">${nw >= 0 ? '+' : ''}${ret}%</strong></div>
          </div>
        `;
        document.getElementById('modal-overlay').classList.remove('hidden');
      });

      const closeModal = () => document.getElementById('modal-overlay').classList.add('hidden');
      document.getElementById('modal-close').addEventListener('click', closeModal);
      document.getElementById('modal-cancel').addEventListener('click', closeModal);
      document.getElementById('modal-confirm-reset').addEventListener('click', () => {
        if (autoplayTimer) {
          clearInterval(autoplayTimer);
          autoplayTimer = null;
          const btn = document.getElementById('btn-autoplay');
          btn.textContent = '▶ 자동';
          btn.classList.remove('bg-emerald-600', 'text-white', 'border-emerald-500');
        }
        try { localStorage.removeItem(AUTOSAVE_KEY); } catch (e) {}
        state = createInitialState();
        state.upcomingEvents = prepareNextDayEvents(state.day + 1);
        state.upcomingEvent = state.upcomingEvents[0] || null;
        saveAutoStateNow();
        closeModal();
        syncUiControlsToState();
        renderAll();
        showToast('새로운 투자 회차가 시작되었습니다!', 'info');
      });

      function setMobileTab(tab) {
        const left = document.getElementById('col-left');
        const center = document.getElementById('col-center');
        const right = document.getElementById('col-right');
        const isRightDirect = ['PORTFOLIO', 'REALESTATE', 'SHOP', 'NEWS', 'RIGHT'].includes(tab);
        if (left) left.classList.toggle('mobile-col-hidden', tab !== 'LEFT');
        if (center) center.classList.toggle('mobile-col-hidden', tab !== 'CENTER');
        if (right) right.classList.toggle('mobile-col-hidden', !isRightDirect);
        if (['PORTFOLIO', 'REALESTATE', 'SHOP', 'NEWS'].includes(tab)) {
          state.rightTab = tab.toLowerCase();
          syncRightTabStyles();
          renderRightPanel();
        }
        document.querySelectorAll('.mobile-nav-btn').forEach(b => {
          const active = b.dataset.mtab === tab;
          b.className = active
            ? 'mobile-nav-btn flex flex-col items-center justify-center py-1 rounded-lg text-indigo-300 bg-indigo-500/20 transition'
            : 'mobile-nav-btn flex flex-col items-center justify-center py-1 rounded-lg text-gray-400 hover:text-white transition';
        });
        if (tab === 'CENTER' && typeof priceChart !== 'undefined' && priceChart) {
          setTimeout(() => priceChart.resize && priceChart.resize(), 30);
        }
      }

      function jumpToStock(stockId) {
        const target = getStock(stockId);
        if (!target) return;
        const isFavHidden = state.marketFilter === 'FAV' && !state.favorites.includes(stockId);
        const isMktHidden = state.marketFilter !== 'ALL' && state.marketFilter !== 'FAV' && target.market !== state.marketFilter;
        const isSecHidden = state.sectorFilter !== 'ALL' && target.sector !== state.sectorFilter;
        const q = (state.searchQuery || '').trim().toLowerCase();
        const isSearchHidden = q && !target.name.toLowerCase().includes(q) && !target.ticker.toLowerCase().includes(q);
        if (isFavHidden || isMktHidden || isSecHidden || isSearchHidden) {
          state.marketFilter = 'ALL';
          state.sectorFilter = 'ALL';
          state.searchQuery = '';
          const searchEl = document.getElementById('stock-search');
          if (searchEl) searchEl.value = '';
          syncMarketFilterStyles();
          syncSectorFilterStyles();
        }
        state.selectedStockId = stockId;
        const limitInput = document.getElementById('input-limit-price');
        if (limitInput) delete limitInput.dataset.userEdited;
        renderAll();
        if (typeof window !== 'undefined' && window.innerWidth < 1024) {
          setMobileTab('CENTER');
        }
        const centerEl = document.getElementById('col-center');
        if (centerEl) {
          const header = document.querySelector('header');
          const offset = (header ? header.offsetHeight : 0) + 12;
          const top = centerEl.getBoundingClientRect().top + window.scrollY - offset;
          window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
          const firstCard = centerEl.firstElementChild;
          if (firstCard) {
            firstCard.classList.remove('ring-2', 'ring-indigo-400');
            void firstCard.offsetWidth;
            firstCard.classList.add('ring-2', 'ring-indigo-400');
            setTimeout(() => firstCard.classList.remove('ring-2', 'ring-indigo-400'), 900);
          }
        }
        const stockBtn = document.querySelector(`#stock-list .stock-item-btn[data-stock-id="${stockId}"]`);
        if (stockBtn) {
          stockBtn.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        }
      }
      const mNav = document.getElementById('mobile-nav-bar');
      if (mNav) {
        mNav.addEventListener('click', (e) => {
          const btn = e.target.closest('.mobile-nav-btn');
          if (!btn) return;
          setMobileTab(btn.dataset.mtab);
        });
      }

      document.getElementById('market-filter-group').addEventListener('click', (e) => {
        const btn = e.target.closest('.market-btn');
        if (!btn) return;
        state.marketFilter = btn.dataset.market;
        syncMarketFilterStyles();
        renderStockList();
      });

      document.getElementById('sector-filter-group').addEventListener('click', (e) => {
        const btn = e.target.closest('.sector-btn');
        if (!btn) return;
        state.sectorFilter = btn.dataset.sector;
        syncSectorFilterStyles();
        renderStockList();
      });

      document.getElementById('stock-search').addEventListener('input', (e) => {
        state.searchQuery = e.target.value;
        renderStockList();
      });

      document.getElementById('stock-list').addEventListener('click', (e) => {
        const favToggle = e.target.closest('.toggle-fav-btn');
        if (favToggle) {
          e.stopPropagation();
          toggleFavorite(favToggle.dataset.favId);
          renderAll();
          return;
        }
        const btn = e.target.closest('.stock-item-btn');
        if (!btn) return;
        state.selectedStockId = btn.dataset.stockId;
        delete document.getElementById('input-limit-price').dataset.userEdited;
        renderAll();
        if (typeof window !== 'undefined' && window.innerWidth < 1024) setMobileTab('CENTER');
      });

      document.getElementById('btn-toggle-fav').addEventListener('click', () => {
        toggleFavorite(state.selectedStockId);
        renderAll();
      });

      const corpDivBtn = document.getElementById('btn-corp-dividend');
      if (corpDivBtn) {
        corpDivBtn.addEventListener('click', () => executeCorpDividend(state.selectedStockId));
      }
      const corpBuybackBtn = document.getElementById('btn-corp-buyback');
      if (corpBuybackBtn) {
        corpBuybackBtn.addEventListener('click', () => executeCorpBuyback(state.selectedStockId));
      }
      const corpMaBtn = document.getElementById('btn-corp-ma');
      if (corpMaBtn) {
        corpMaBtn.addEventListener('click', () => {
          const sel = document.getElementById('ma-target-select');
          if (!sel || !sel.value) {
            SoundFX.error();
            showToast('인수할 대상 기업을 선택하세요.', 'warn');
            return;
          }
          executeCorpMA(state.selectedStockId, sel.value);
        });
      }

      document.getElementById('btn-close-all-pos').addEventListener('click', () => {
        if (state.positions.length === 0) return;
        let totalReturn = 0;
        let totalPnl = 0;
        const count = state.positions.length;
        for (const p of state.positions) {
          const s = getStock(p.stockId);
          const pnl = s ? (p.side === 'LONG' ? (s.price - p.entryPrice) * p.qty : (p.entryPrice - s.price) * p.qty) : 0;
          totalPnl += pnl;
          totalReturn += Math.max(0, Math.round(p.margin + pnl));
        }
        state.cash += totalReturn;
        state.positions = [];
        SoundFX.sell();
        showToast(`📉 롱/숏 포지션 ${count}건 일괄 청산 완료! (손익 ${totalPnl >= 0 ? '+' : ''}${formatKRW(totalPnl)})`, totalPnl >= 0 ? 'buy' : 'sell');
        renderAll();
      });

      document.getElementById('btn-sell-all-holdings').addEventListener('click', () => {
        const entries = Object.entries(state.holdings).filter(([, h]) => h && h.qty > 0);
        if (entries.length === 0) return;
        let totalProceeds = 0;
        for (const [id, h] of entries) {
          const s = getStock(id);
          if (s) totalProceeds += s.price * h.qty;
          delete state.holdings[id];
        }
        state.cash += totalProceeds;
        SoundFX.sell();
        showToast(`💰 보유 현물 ${entries.length}종목 전량 매도 완료! (+${formatKRW(totalProceeds)})`, 'sell');
        renderAll();
      });

      document.getElementById('pf-holdings-list').addEventListener('click', (e) => {
        const btn = e.target.closest('.pf-holding-btn');
        if (!btn) return;
        jumpToStock(btn.dataset.stockId);
      });

      function setOrderTab(mode) {
        state.orderMode = mode;
        document.getElementById('tab-order-market').className = mode === 'MARKET'
          ? 'px-2.5 py-1 rounded-md bg-indigo-600 text-white transition'
          : 'px-2.5 py-1 rounded-md text-gray-400 hover:text-white transition';
        document.getElementById('tab-order-limit').className = mode === 'LIMIT'
          ? 'px-2.5 py-1 rounded-md bg-indigo-600 text-white transition'
          : 'px-2.5 py-1 rounded-md text-gray-400 hover:text-white transition';
        document.getElementById('tab-order-margin').className = mode === 'MARGIN'
          ? 'px-2.5 py-1 rounded-md bg-amber-600 text-white transition'
          : 'px-2.5 py-1 rounded-md text-amber-300/90 hover:text-amber-200 transition';
        document.getElementById('limit-price-wrap').classList.toggle('hidden', mode !== 'LIMIT');
        document.getElementById('margin-controls-wrap').classList.toggle('hidden', mode !== 'MARGIN');
        if (mode === 'MARGIN') {
          document.getElementById('input-qty').value = Math.min(Math.max(100000, Math.floor(state.cash * 0.2)), state.cash) || 1000000;
        } else {
          document.getElementById('input-qty').value = 1;
        }
        renderOrderPanel();
      }

      document.getElementById('tab-order-market').addEventListener('click', () => setOrderTab('MARKET'));
      document.getElementById('tab-order-limit').addEventListener('click', () => {
        delete document.getElementById('input-limit-price').dataset.userEdited;
        setOrderTab('LIMIT');
      });
      document.getElementById('tab-order-margin').addEventListener('click', () => setOrderTab('MARGIN'));

      document.getElementById('qty-basis-wrap').addEventListener('click', (e) => {
        const btn = e.target.closest('.qty-basis-btn');
        if (!btn) return;
        state.qtyBasis = btn.dataset.qbasis;
        renderOrderPanel();
      });

      document.getElementById('leverage-btn-group').addEventListener('click', (e) => {
        const btn = e.target.closest('.lev-btn');
        if (!btn) return;
        state.selectedLeverage = parseInt(btn.dataset.lev, 10);
        document.querySelectorAll('.lev-btn').forEach(b => {
          b.className = b === btn
            ? 'lev-btn px-2 py-0.5 rounded bg-amber-600 text-white font-bold'
            : 'lev-btn px-2 py-0.5 rounded bg-card text-gray-300 border border-border font-bold';
        });
        renderOrderPanel();
      });

      document.getElementById('tp-btn-group').addEventListener('click', (e) => {
        const btn = e.target.closest('.tp-btn');
        if (!btn) return;
        state.selectedTpPct = parseInt(btn.dataset.tp, 10);
        document.querySelectorAll('.tp-btn').forEach(b => {
          b.className = b === btn
            ? 'tp-btn px-2 py-0.5 rounded bg-indigo-600 text-white font-bold'
            : 'tp-btn px-2 py-0.5 rounded bg-card text-gray-300 border border-border';
        });
      });

      document.getElementById('sl-btn-group').addEventListener('click', (e) => {
        const btn = e.target.closest('.sl-btn');
        if (!btn) return;
        state.selectedSlPct = parseInt(btn.dataset.sl, 10);
        document.querySelectorAll('.sl-btn').forEach(b => {
          b.className = b === btn
            ? 'sl-btn px-2 py-0.5 rounded bg-indigo-600 text-white font-bold'
            : 'sl-btn px-2 py-0.5 rounded bg-card text-gray-300 border border-border';
        });
      });

      document.querySelectorAll('.loan-preset-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const val = btn.dataset.loanPreset;
          const avail = Math.max(0, calcLoanLimit() - state.loan);
          document.getElementById('input-loan-amt').value = val === 'MAX' ? avail : parseInt(val, 10);
        });
      });

      document.getElementById('btn-borrow-loan').addEventListener('click', () => {
        const amt = Math.floor(Number(document.getElementById('input-loan-amt').value) || 0);
        const avail = Math.max(0, calcLoanLimit() - state.loan);
        if (amt <= 0) { SoundFX.error(); showToast('올바른 대출 금액을 입력하세요.', 'warn'); return; }
        if (amt > avail) { SoundFX.error(); showToast(`대출 가능 한도(${formatKRW(avail)})를 초과했습니다.`, 'warn'); return; }
        state.loan += amt;
        state.cash += amt;
        SoundFX.buy();
        showToast(`🏦 ${formatKRW(amt)} 대출 실행 완료!`, 'info');
        renderAll();
      });

      document.getElementById('btn-repay-loan').addEventListener('click', () => {
        const amt = Math.floor(Number(document.getElementById('input-loan-amt').value) || 0);
        if (state.loan <= 0) { showToast('상환할 대출금이 없습니다.', 'info'); return; }
        const pay = Math.min(amt, state.loan, state.cash);
        if (pay <= 0) { SoundFX.error(); showToast('상환할 현금 또는 금액을 확인하세요.', 'warn'); return; }
        state.loan -= pay;
        state.cash -= pay;
        SoundFX.sell();
        showToast(`🏦 대출 원금 ${formatKRW(pay)} 상환 완료!`, 'info');
        renderAll();
      });

      document.getElementById('btn-repay-all-loan').addEventListener('click', () => {
        if (state.loan <= 0) { showToast('상환할 대출금이 없습니다.', 'info'); return; }
        const pay = Math.min(state.loan, state.cash);
        if (pay <= 0) { SoundFX.error(); showToast('보유 현금이 부족합니다.', 'warn'); return; }
        state.loan -= pay;
        state.cash -= pay;
        SoundFX.sell();
        showToast(`🏦 ${formatKRW(pay)} 상환 완료!`, 'info');
        renderAll();
      });

      document.getElementById('panel-shop').addEventListener('click', (e) => {
        const subBtn = e.target.closest('.shop-subtab-btn');
        if (subBtn) {
          state.shopTab = subBtn.dataset.shoptab;
          renderRightPanel();
        }
      });

      document.getElementById('shop-items-list').addEventListener('click', (e) => {
        const cosmicRaidBtn = e.target.closest('.cosmic-raid-btn');
        if (cosmicRaidBtn) {
          const st = Math.max(0, Math.min(COSMIC_PROJECTS.length, state.cosmicStage || 0));
          if (st <= 0 || state.cosmicRaidDay === state.day) return;
          state.cosmicRaidDay = state.day;
          const baseInc = calcCosmicMonthlyIncome();
          const mult = (st >= 9 ? 2.0 : (st >= 5 ? 1.5 : 1.0)) * (1.2 + Math.random() * 1.3);
          const reward = Math.min(1e250, Math.round(baseInc * mult));
          state.cash = Math.min(1e250, state.cash + reward);
          let extraMsg = '';
          if (Math.random() < 0.35) {
            state.oracleTokens += 1;
            extraMsg = ' + 🔮 예지권 +1 획득!';
          }
          SoundFX.buy();
          showToast(`🚀 [성간 자원 채굴] 희귀 헬륨-3·중원소 채굴 성공! +${formatKRW(reward)}${extraMsg}`, 'buy');
          renderAll();
          return;
        }

        const gateRaidBtn = e.target.closest('.gate-raid-btn');
        if (gateRaidBtn) {
          const st = Math.max(0, Math.min(GATE_PROJECTS.length, state.gateStage || 0));
          if (st <= 0 || state.gateRaidDay === state.day) return;
          state.gateRaidDay = state.day;
          const baseInc = calcGateMonthlyIncome();
          const mult = (st >= 12 ? 2.0 : (st >= 7 ? 1.5 : 1.0)) * (st >= 3 ? 1.25 : 1.0) * (1.3 + Math.random() * 1.4);
          const reward = Math.min(1e250, Math.round(baseInc * mult));
          state.cash = Math.min(1e250, state.cash + reward);
          let extraMsg = '';
          if (Math.random() < 0.35) {
            state.oracleTokens += 1;
            extraMsg = ' + 🔮 예지권 +1 드랍!';
          }
          SoundFX.buy();
          showToast(`⚔️ [게이트 보스 토벌] 마정석·보스 코어 정산! +${formatKRW(reward)}${extraMsg}`, 'buy');
          renderAll();
          return;
        }

        const cosmicBtn = e.target.closest('.buy-cosmic-btn');
        if (cosmicBtn) {
          const nextStage = parseInt(cosmicBtn.dataset.cosmicStage, 10);
          const proj = COSMIC_PROJECTS.find(p => p.stage === nextStage);
          if (!proj || (state.cosmicStage || 0) + 1 !== proj.stage) return;
          if (state.cash < proj.cost) {
            SoundFX.error();
            showToast(`자금이 부족합니다! (${formatKRW(proj.cost)} 필요)`, 'warn');
            return;
          }
          state.cash -= proj.cost;
          state.cosmicStage = proj.stage;
          if (!state.flexStats) state.flexStats = { bioAge: 30, totalSpent: 0, counts: {} };
          state.flexStats.totalSpent += proj.cost;
          SoundFX.buy();
          showToast(`🚀 [${proj.name} 완료!] 칭호 '${proj.titleRank}' 획득!`, 'buy');
          renderAll();
          return;
        }

        const gateBtn = e.target.closest('.buy-gate-btn');
        if (gateBtn) {
          const nextStage = parseInt(gateBtn.dataset.gateStage, 10);
          const proj = GATE_PROJECTS.find(p => p.stage === nextStage);
          if (!proj || (state.gateStage || 0) + 1 !== proj.stage) return;
          if (state.cash < proj.cost) {
            SoundFX.error();
            showToast(`자금이 부족합니다! (${formatKRW(proj.cost)} 필요)`, 'warn');
            return;
          }
          state.cash -= proj.cost;
          state.gateStage = proj.stage;
          if (!state.flexStats) state.flexStats = { bioAge: 30, totalSpent: 0, counts: {} };
          state.flexStats.totalSpent += proj.cost;
          SoundFX.buy();
          showToast(`⚔️ [${proj.name} 완료!] 칭호 '${proj.titleRank}' 획득!`, 'buy');
          renderAll();
          return;
        }

        const flexBtn = e.target.closest('.buy-flex-btn');
        if (flexBtn) {
          const item = REPEATABLE_FLEX_ITEMS.find(i => i.id === flexBtn.dataset.buyFlex) || SPECIAL_REPEATABLE_ITEMS.find(i => i.id === flexBtn.dataset.buyFlex);
          if (!item) return;
          if (state.cash < item.price) {
            SoundFX.error();
            showToast(`자금이 부족합니다! (${formatKRW(item.price)} 필요)`, 'warn');
            return;
          }
          state.cash -= item.price;
          if (!state.flexStats) state.flexStats = { bioAge: 30, totalSpent: 0, counts: {} };
          state.flexStats.totalSpent += item.price;
          if (item.category !== 'NIGHT') {
            state.flexStats.counts[item.id] = (state.flexStats.counts[item.id] || 0) + 1;
          }
          if (item.ageDelta) state.flexStats.bioAge = Math.max(1, state.flexStats.bioAge + item.ageDelta);
          SoundFX.buy();
          let bonusMsg = '';
          if (item.oracleChance && Math.random() < item.oracleChance) {
            state.oracleTokens += 1;
            bonusMsg = ' + 🔮 은밀한 술자리 찌라시(예지권 +1) 입수!';
          }
          const pickedToast = Array.isArray(item.toasts) && item.toasts.length > 0
            ? pick(item.toasts)
            : (item.toast || `${item.icon} ${item.name} ${item.category === 'COLLECTION' ? '소장 완료!' : '플렉스!'}`);
          const extra = item.ageDelta
            ? ` (현재 신체나이 ${state.flexStats.bioAge}세)`
            : item.category === 'COLLECTION'
              ? ` (보유 ${state.flexStats.counts[item.id]}점)`
              : '';
          showToast(`${pickedToast}${extra}${bonusMsg}`, 'buy');
          renderAll();
          return;
        }

        const sellColBtn = e.target.closest('.sell-collect-btn');
        if (sellColBtn) {
          const item = COLLECTION_ITEMS.find(i => i.id === sellColBtn.dataset.sellCollect);
          const curCnt = (state.flexStats?.counts && state.flexStats.counts[item?.id]) || 0;
          if (!item || curCnt <= 0) return;
          const proceeds = Math.round(item.price * 0.70);
          state.cash = Math.min(1e250, state.cash + proceeds);
          state.flexStats.counts[item.id] = curCnt - 1;
          SoundFX.sell();
          showToast(`💎 [${item.name}] 경매 매각 완료 (+${formatKRW(proceeds)} · 잔여 ${curCnt - 1}점)`, 'sell');
          renderAll();
          return;
        }

        const btn = e.target.closest('.buy-shop-btn');
        if (!btn) return;
        const item = SHOP_ITEMS.find(i => i.id === btn.dataset.buyShop);
        if (!item || hasShopItem(item.id)) return;
        if (state.cash < item.price) {
          SoundFX.error();
          showToast(`자금이 부족합니다! (${formatKRW(item.price)} 필요)`, 'warn');
          return;
        }
        state.cash -= item.price;
        state.ownedShopItems.push(item.id);
        SoundFX.buy();
        showToast(`🛸 [구매 완료] ${item.name} 패시브 버프가 영구 활성화되었습니다!`, 'buy');
        renderAll();
      });

      document.getElementById('input-qty').addEventListener('input', renderOrderPanel);
      document.getElementById('input-limit-price').addEventListener('input', (e) => {
        e.target.dataset.userEdited = '1';
        renderOrderPanel();
      });

      document.querySelectorAll('.qty-pct-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const pct = parseFloat(btn.dataset.pct);
          const s = getStock(state.selectedStockId);
          if (!s) return;
          const price = state.orderMode === 'LIMIT'
            ? (parseInt(document.getElementById('input-limit-price').value, 10) || s.price)
            : s.price;
          if (state.orderMode === 'MARGIN') {
            document.getElementById('input-qty').value = Math.max(10000, Math.floor(state.cash * pct));
          } else {
            let maxBuy = Math.floor(state.cash / price);
            if (s.totalShares > 0) {
              const remainShares = Math.max(0, Math.floor(s.totalShares - (state.holdings[s.id]?.qty || 0)));
              maxBuy = Math.min(maxBuy, remainShares);
            }
            const maxSell = state.holdings[s.id]?.qty || 0;
            const base = state.qtyBasis === 'SELL' ? maxSell : maxBuy;
            const qty = base > 0 ? Math.max(1, Math.floor(base * pct)) : 0;
            document.getElementById('input-qty').value = qty;
          }
          renderOrderPanel();
        });
      });

      function openMarginPosition(side) {
        const s = getStock(state.selectedStockId);
        const margin = Math.floor(Number(document.getElementById('input-qty').value) || 0);
        if (!s || margin <= 0) {
          SoundFX.error();
          showToast('투입할 증거금을 올바르게 입력하세요.', 'warn');
          return;
        }
        if (s.delistWarning) {
          SoundFX.error();
          showToast('상폐 예고(정리매매) 종목은 신규 레버리지 진입이 제한됩니다.', 'warn');
          return;
        }
        if (margin > state.cash) {
          SoundFX.error();
          showToast('보유 현금이 부족합니다.', 'warn');
          return;
        }
        state.cash -= margin;
        const notional = margin * state.selectedLeverage;
        const qty = notional / s.price;
        state.positions.push({
          id: 'pos_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
          stockId: s.id,
          side,
          leverage: state.selectedLeverage,
          margin,
          entryPrice: s.price,
          qty,
          tpPct: state.selectedTpPct || 0,
          slPct: state.selectedSlPct || 0
        });
        SoundFX.buy();
        showToast(`${side === 'LONG' ? '📈 롱' : '📉 숏'} ${state.selectedLeverage}x 오픈: ${s.name} (증거금 ${formatKRW(margin)})`, side === 'LONG' ? 'buy' : 'sell');
        renderAll();
      }

      document.getElementById('btn-buy').addEventListener('click', () => {
        const qty = parseInt(document.getElementById('input-qty').value, 10);
        if (state.orderMode === 'MARGIN') openMarginPosition('LONG');
        else if (state.orderMode === 'LIMIT') placeLimitOrder('BUY');
        else executeTrade(state.selectedStockId, 'BUY', qty);
      });

      document.getElementById('btn-sell').addEventListener('click', () => {
        const qty = parseInt(document.getElementById('input-qty').value, 10);
        if (state.orderMode === 'MARGIN') openMarginPosition('SHORT');
        else if (state.orderMode === 'LIMIT') placeLimitOrder('SELL');
        else executeTrade(state.selectedStockId, 'SELL', qty);
      });

      let memoTimer = null;
      document.getElementById('stock-memo').addEventListener('input', (e) => {
        state.memos[state.selectedStockId] = e.target.value;
        saveMemos();
        const badge = document.getElementById('memo-saved-badge');
        badge.style.opacity = '1';
        clearTimeout(memoTimer);
        memoTimer = setTimeout(() => { badge.style.opacity = '0'; }, 1200);
      });

      document.querySelectorAll('.right-tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          state.rightTab = btn.dataset.righttab;
          syncRightTabStyles();
        });
      });

      document.getElementById('pf-positions-list').addEventListener('click', (e) => {
        const btn = e.target.closest('.close-pos-btn');
        if (!btn) return;
        const posId = btn.dataset.closePos;
        const idx = state.positions.findIndex(p => p.id === posId);
        if (idx === -1) return;
        const p = state.positions[idx];
        const s = getStock(p.stockId);
        const pnl = s ? (p.side === 'LONG' ? (s.price - p.entryPrice) * p.qty : (p.entryPrice - s.price) * p.qty) : 0;
        const payout = Math.max(0, Math.round(p.margin + pnl));
        state.cash += payout;
        state.positions.splice(idx, 1);
        SoundFX.sell();
        showToast(`포지션 청산 완료: ${formatKRW(payout)} 회수 (${pnl >= 0 ? '+' : ''}${formatKRW(pnl)})`, pnl >= 0 ? 'buy' : 'sell');
        renderAll();
      });

      document.getElementById('re-search').addEventListener('input', (e) => {
        state.reSearchQuery = e.target.value;
        renderRightPanel();
      });

      document.getElementById('re-batch-group').addEventListener('click', (e) => {
        const btn = e.target.closest('.re-batch-btn');
        if (!btn) return;
        const val = btn.dataset.rebatch;
        state.reBatchSize = val === 'MAX' ? 'MAX' : parseInt(val, 10);
        document.querySelectorAll('.re-batch-btn').forEach(b => {
          const isMax = b.dataset.rebatch === 'MAX';
          b.className = b === btn
            ? 're-batch-btn px-1.5 py-0.5 rounded bg-emerald-600 text-white text-[10px] font-bold'
            : `re-batch-btn px-1.5 py-0.5 rounded bg-card ${isMax ? 'text-amber-300' : 'text-gray-300'} border border-border text-[10px] font-bold`;
        });
        renderRightPanel();
      });

      const reSubtabGroup = document.getElementById('re-subtab-group');
      if (reSubtabGroup) {
        reSubtabGroup.addEventListener('click', (e) => {
          const btn = e.target.closest('.re-subtab-btn');
          if (!btn) return;
          state.reTab = btn.dataset.retab;
          renderRightPanel();
        });
      }

      document.getElementById('realestate-list').addEventListener('click', (e) => {
        const buildBtn = e.target.closest('.re-build-btn');
        if (buildBtn) {
          const land = state.realEstate.find(l => l.id === buildBtn.dataset.buildLand);
          const spec = CITY_BUILDINGS[buildBtn.dataset.buildType];
          if (!land || !spec || land.category !== 'CITY') return;
          const hasLand = land.owned >= spec.reqUnits;
          const cost = hasLand
            ? Math.round(land.price * spec.reqUnits * spec.costMult)
            : Math.round(land.price * spec.reqUnits * (1 + spec.costMult));
          if (state.cash < cost) {
            SoundFX.error();
            showToast(`${hasLand ? '건설' : '일괄 매수'} 자금이 부족합니다! (${formatKRW(cost)} 필요)`, 'warn');
            return;
          }
          state.cash -= cost;
          if (hasLand) land.owned -= spec.reqUnits;
          if (!land.buildings) land.buildings = { large: 0, landmark: 0, mega: 0 };
          land.buildings[spec.key] = (land.buildings[spec.key] || 0) + 1;
          SoundFX.buy();
          showToast(`${spec.icon} [${land.city}] ${spec.name} ${hasLand ? '건설 완공' : '일괄 매수'}! (총 ${land.buildings[spec.key]}채)`, 'buy');
          renderAll();
          return;
        }

        const buildSellBtn = e.target.closest('.re-build-sell-btn');
        if (buildSellBtn) {
          const land = state.realEstate.find(l => l.id === buildSellBtn.dataset.buildSellLand);
          const spec = CITY_BUILDINGS[buildSellBtn.dataset.buildSellType];
          if (!land || !spec || land.category !== 'CITY' || !land.buildings || (land.buildings[spec.key] || 0) <= 0) return;
          const proceeds = Math.round(land.price * spec.reqUnits * spec.valMult);
          state.cash += proceeds;
          land.buildings[spec.key] -= 1;
          SoundFX.sell();
          showToast(`${spec.icon} [${land.city}] ${spec.name} 1채 매도 (+${formatKRW(proceeds)})`, 'sell');
          renderAll();
          return;
        }

        const addSlotBtn = e.target.closest('.farm-add-slot-btn');
        if (addSlotBtn) { addFarmCropSlot(addSlotBtn.dataset.farmLand); return; }
        const splitBtn = e.target.closest('.farm-split-btn');
        if (splitBtn) { splitFarmEvenly(splitBtn.dataset.farmLand); return; }
        const moveBtn = e.target.closest('.farm-move-btn');
        if (moveBtn) { moveFarmUnits(moveBtn.dataset.farmLand, parseInt(moveBtn.dataset.slotIdx, 10), parseInt(moveBtn.dataset.delta, 10)); return; }
        const delSlotBtn = e.target.closest('.farm-del-slot-btn');
        if (delSlotBtn) { removeFarmCropSlot(delSlotBtn.dataset.farmLand, parseInt(delSlotBtn.dataset.slotIdx, 10)); return; }

        const buyBtn = e.target.closest('.re-buy-btn');
        const sellBtn = e.target.closest('.re-sell-btn');
        if (buyBtn) {
          const land = state.realEstate.find(l => l.id === buyBtn.dataset.reBuy);
          if (!land) return;
          const maxAfford = Math.floor(state.cash / land.price);
          const count = state.reBatchSize === 'MAX' ? maxAfford : Math.min(state.reBatchSize, maxAfford);
          if (count <= 0) {
            SoundFX.error();
            showToast('매수 자금이 부족합니다.', 'warn');
            return;
          }
          const cost = land.price * count;
          state.cash -= cost;
          land.avgPrice = Math.round(((land.owned * land.avgPrice) + cost) / (land.owned + count));
          land.owned += count;
          if (land.category === 'FARM') syncFarmAlloc(land);
          SoundFX.buy();
          const unitTxt = (land.category || 'CITY') === 'CITY' ? `${(count * 100).toLocaleString()}평` : `${count.toLocaleString()}구좌`;
          const iconTxt = land.category === 'FARM' ? '🌾' : land.category === 'MINE' ? '⛏️' : '🏙️';
          showToast(`${iconTxt} ${land.city} ${unitTxt} 매수 (${formatKRW(cost)})`, 'buy');
          renderAll();
        } else if (sellBtn) {
          const land = state.realEstate.find(l => l.id === sellBtn.dataset.reSell);
          if (!land || land.owned <= 0) return;
          const count = state.reBatchSize === 'MAX' ? land.owned : Math.min(state.reBatchSize, land.owned);
          const proceeds = land.price * count;
          state.cash += proceeds;
          land.owned -= count;
          if (land.category === 'FARM') syncFarmAlloc(land);
          if (land.owned === 0) land.avgPrice = 0;
          SoundFX.sell();
          const unitTxt = (land.category || 'CITY') === 'CITY' ? `${(count * 100).toLocaleString()}평` : `${count.toLocaleString()}구좌`;
          const iconTxt = land.category === 'FARM' ? '🌾' : land.category === 'MINE' ? '⛏️' : '🏙️';
          showToast(`${iconTxt} ${land.city} ${unitTxt} 매도 (${formatKRW(proceeds)})`, 'sell');
          renderAll();
        }
      });

      document.getElementById('realestate-list').addEventListener('change', (e) => {
        const sel = e.target.closest('.farm-crop-select');
        if (!sel) return;
        const landId = sel.dataset.farmLand;
        const slotIdx = parseInt(sel.dataset.slotIdx, 10) || 0;
        const ok = changeFarmSlotCrop(landId, slotIdx, sel.value);
        if (!ok) renderRightPanel();
      });

      document.getElementById('news-filter-group').addEventListener('click', (e) => {
        const btn = e.target.closest('.news-filter-btn');
        if (!btn) return;
        state.newsFilter = btn.dataset.nfilter;
        state.newsPage = 1;
        document.querySelectorAll('.news-filter-btn').forEach(b => {
          b.className = b === btn
            ? 'news-filter-btn px-2 py-0.5 rounded bg-indigo-600 text-white'
            : 'news-filter-btn px-2 py-0.5 rounded bg-card text-gray-400 hover:text-white';
        });
        renderRightPanel();
      });

      document.getElementById('news-prev-page').addEventListener('click', () => {
        if (state.newsPage > 1) {
          state.newsPage -= 1;
          renderRightPanel();
        }
      });

      document.getElementById('news-next-page').addEventListener('click', () => {
        state.newsPage += 1;
        renderRightPanel();
      });

      document.getElementById('btn-cheat-oracle').addEventListener('click', () => {
        state.oracleTokens += 10;
        SoundFX.buy();
        showToast('🔮 치트 발동! 예지권 +10개 획득', 'info');
        renderAll();
      });

      function triggerCustomMegaEvent(isBullish) {
        if (state.oracleTokens < 10) {
          SoundFX.error();
          showToast('직접 이벤트 생성은 예지권 10개가 필요합니다!', 'warn');
          return;
        }
        const s = getStock(state.selectedStockId);
        if (!s) return;
        state.oracleTokens -= 10;

        const duration = randInt(2, 4);
        let ev;
        if (isBullish) {
          const mult = randInt(30, 500);
          ev = {
            tag: `💥직접폭등 ${mult}배`,
            isMega: true,
            megaScope: 'STOCK',
            stockId: s.id,
            megaMult: mult,
            duration,
            title: `⚡ [메가 호재 발동] ${s.name}, 우주적 독점 계약 및 가치 ${mult}배 폭등!`,
            desc: `${s.name} 시세가 다음 달 단숨에 ${mult}배 폭등하며 ${duration}개월간 상승 여진이 이어집니다.`
          };
        } else {
          const crashMult = +(0.03 + Math.random() * 0.10).toFixed(2);
          const dropPct = Math.round((1 - crashMult) * 100);
          ev = {
            tag: `💣직접폭락 -${dropPct}%`,
            isMega: true,
            megaScope: 'STOCK',
            stockId: s.id,
            megaMult: crashMult,
            duration,
            title: `💣 [블랙스완 발동] ${s.name}, 치명적 악재 폭발로 -${dropPct}% 대폭락!`,
            desc: `${s.name} 가격이 다음 달 -${dropPct}% 폭락하며 ${duration}개월간 약세 여진이 지속됩니다.`
          };
        }

        const newPlan = {
          kind: 'MEGA',
          ev,
          durationDays: duration,
          targetName: s.name,
          hintText: isBullish
            ? `예상 등락: 💥 +${ev.megaMult.toLocaleString()}배 폭등 (여진 ${duration}개월)`
            : `예상 등락: 💣 -${Math.round((1 - ev.megaMult) * 100)}% 폭락 (여진 ${duration}개월)`
        };
        if (!Array.isArray(state.upcomingEvents)) state.upcomingEvents = [];
        state.upcomingEvents = state.upcomingEvents.filter(u => u && u.kind !== 'NONE');
        state.upcomingEvents.push(newPlan);
        state.upcomingEvent = state.upcomingEvents[0];
        SoundFX.buy();
        showToast(`${isBullish ? '💥' : '💣'} 다음 달(${state.day + 1}개월차) ${s.name} ${isBullish ? '메가 폭등' : '대폭락'} 공시가 추가 예약되었습니다!`, isBullish ? 'buy' : 'sell');
        renderAll();
      }

      document.getElementById('btn-create-mega-pump').addEventListener('click', () => triggerCustomMegaEvent(true));
      document.getElementById('btn-create-mega-crash').addEventListener('click', () => triggerCustomMegaEvent(false));

      document.getElementById('btn-mega-radar').addEventListener('click', () => {
        if (state.megaRadarResult && state.megaRadarResult.targetDay > state.day) {
          showToast(`이미 ${state.megaRadarResult.targetDay}개월차 메가 호재가 포착되어 있습니다!`, 'info');
          return;
        }
        if (state.oracleTokens < 4) {
          SoundFX.error();
          showToast('메가 레이더는 예지권 4개가 필요합니다!', 'warn');
          return;
        }
        state.oracleTokens -= 4;

        let radarDay = null;
        let radarPlan = null;

        const pendingMega = (state.upcomingEvents || []).find(u => u && u.kind === 'MEGA' && u.ev && u.ev.megaMult >= 1);
        if (pendingMega) {
          radarDay = state.day + 1;
          radarPlan = pendingMega;
        } else {
          const queuedDays = Object.keys(state.futureEventQueue || {}).map(Number).filter(d => d > state.day).sort((a, b) => a - b);
          for (const d of queuedDays) {
            const p = state.futureEventQueue[d];
            if (p && p.kind === 'MEGA' && p.ev && p.ev.megaMult >= 1) {
              radarDay = d;
              radarPlan = p;
              break;
            }
          }
        }

        if (!radarPlan) {
          const ev = generateMegaEvent(true);
          const tName = ev.megaScope === 'MARKET'
            ? '전체 시장'
            : ev.megaScope === 'SECTOR'
              ? SECTORS[ev.sector].name
              : (getStock(ev.stockId)?.name || '해당 종목');
          radarPlan = {
            kind: 'MEGA',
            ev,
            durationDays: ev.duration,
            targetName: tName,
            hintText: `예상 등락: 💥 +${ev.megaMult.toLocaleString()}배 폭등 (여진 ${ev.duration}개월)`
          };
          if (Math.random() < 0.30) {
            radarDay = state.day + 1;
            if (!Array.isArray(state.upcomingEvents)) state.upcomingEvents = [];
            state.upcomingEvents = state.upcomingEvents.filter(u => u && u.kind !== 'NONE');
            state.upcomingEvents.push(radarPlan);
            state.upcomingEvent = state.upcomingEvents[0];
          } else {
            radarDay = state.day + randInt(2, 6);
            if (!state.futureEventQueue) state.futureEventQueue = {};
            state.futureEventQueue[radarDay] = radarPlan;
          }
        }

        state.megaRadarResult = { targetDay: radarDay, plan: radarPlan };

        const noteTitle = `[메가 레이더] ${radarPlan.ev.title}`;
        if (!state.oracleNotes.some(n => n.targetDay === radarDay && n.title === noteTitle)) {
          const dur = radarPlan.durationDays || 3;
          state.oracleNotes.unshift({
            id: 'onote_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
            recordedDay: state.day,
            targetDay: radarDay,
            peakDay: radarDay + dur,
            title: noteTitle,
            desc: radarPlan.ev.desc,
            hintText: radarPlan.hintText,
            durationHint: `${radarDay}개월차 발동 후 ${dur}개월간 상승 여진 → ${radarDay + dur}개월차 🔺꼭지 예상`,
            timingLines: [],
            stockId: radarPlan.ev.stockId || null,
            targetName: radarPlan.targetName || ''
          });
          if (state.oracleNotes.length > 30) state.oracleNotes = state.oracleNotes.slice(0, 30);
        }

        SoundFX.buy();
        showToast(`📡 메가 레이더 포착! ${radarDay}개월차 (${radarPlan.targetName}) 폭등 확정!`, 'buy');
        renderAll();
      });

      document.getElementById('mega-radar-box').addEventListener('click', (e) => {
        const btn = e.target.closest('.oracle-jump-btn');
        if (!btn) return;
        jumpToStock(btn.dataset.oracleStock);
      });

      document.getElementById('btn-use-oracle').addEventListener('click', () => {
        if (state.oracleRevealed) return;
        if (state.oracleTokens <= 0) {
          SoundFX.error();
          showToast('예지권이 부족합니다! 상단의 [+10 치트] 버튼을 눌러보세요.', 'warn');
          return;
        }
        state.oracleTokens -= 1;
        state.oracleRevealed = true;
        SoundFX.news();
        showToast('🔮 다음 달(다음 턴)의 공시 예지를 확인했습니다!', 'info');
        renderAll();
      });

      document.getElementById('oracle-preview-box').addEventListener('click', (e) => {
        const saveBtn = e.target.closest('.save-oracle-note-btn');
        const upcomingList = (Array.isArray(state.upcomingEvents) && state.upcomingEvents.length > 0)
          ? state.upcomingEvents
          : (state.upcomingEvent ? [state.upcomingEvent] : []);
        if (saveBtn && state.oracleRevealed && upcomingList.length > 0) {
          const targetDay = state.day + 1;
          const timingLines = [];
          if (state.marketMomentum) {
            const mLabel = state.marketMomentum.drift >= 0 ? '🔺전시장 꼭지' : '🔻전시장 바닥';
            timingLines.push(`전체 시장 (${state.marketMomentum.label}): ${state.marketMomentum.daysLeft}개월 뒤 ${mLabel} (${state.day + state.marketMomentum.daysLeft}개월차)`);
          }
          for (const [stId, mom] of Object.entries(state.stockMomentum)) {
            const st = getStock(stId);
            if (!st) continue;
            const label = mom.drift >= 0 ? '🔺꼭지(단기 고점)' : '🔻바닥(단기 저점)';
            timingLines.push(`${st.name}: ${mom.daysLeft}개월 뒤 ${label} (${state.day + mom.daysLeft}개월차)`);
          }
          for (const [secKey, days] of Object.entries(state.sectorCycleDays)) {
            const cyc = state.sectors[secKey]?.cycle || 0;
            if (cyc !== 0) {
              const label = cyc > 0 ? '🔺업황 꼭지' : '🔻업황 바닥';
              timingLines.push(`${SECTORS[secKey].name}: ${days}개월 뒤 ${label} (${state.day + days}개월차)`);
            }
          }
          const activeUps = upcomingList.filter(u => u && u.kind !== 'NONE' && u.ev);
          const toSave = activeUps.length > 0 ? activeUps : [upcomingList[0]];
          let added = 0;
          for (const up of toSave) {
            const title = up.ev ? up.ev.title : `${targetDay}개월차 특이 공시 없음`;
            if (state.oracleNotes.some(n => n.targetDay === targetDay && n.title === title)) continue;
            let durationHint = '';
            if (up.durationDays && up.durationDays > 0 && up.ev) {
              const isUpTrend = up.kind === 'MEGA' ? up.ev.megaMult >= 1 : (up.ev.delta || 0) >= 0;
              durationHint = `다음 달 발동 후 ${up.durationDays}개월간 지속 → ${targetDay + up.durationDays}개월차 ${isUpTrend ? '🔺꼭지(고점)' : '🔻바닥(저점)'} 도달 예상`;
            }
            const peakDay = (up.durationDays && up.durationDays > 0 && up.ev) ? (targetDay + up.durationDays) : null;
            state.oracleNotes.unshift({
              id: 'onote_' + Date.now() + '_' + Math.floor(Math.random() * 1000) + '_' + added,
              recordedDay: state.day,
              targetDay,
              peakDay,
              title,
              desc: up.ev ? up.ev.desc : (up.hintText || ''),
              hintText: up.hintText || '',
              durationHint,
              timingLines: added === 0 ? timingLines.slice(0, 3) : [],
              stockId: up.ev?.stockId || null,
              targetName: up.targetName || ''
            });
            added += 1;
          }
          if (added === 0) {
            showToast('이미 예언 노트에 저장된 예언입니다.', 'info');
            return;
          }
          if (state.oracleNotes.length > 30) state.oracleNotes = state.oracleNotes.slice(0, 30);
          SoundFX.buy();
          showToast(`📒 예언 노트에 ${added}건 저장했습니다! (${state.oracleNotes.length}/30)`, 'info');
          renderRightPanel();
          return;
        }
        const btn = e.target.closest('.oracle-jump-btn');
        if (!btn) return;
        jumpToStock(btn.dataset.oracleStock);
      });

      document.getElementById('oracle-notes-list').addEventListener('click', (e) => {
        const delBtn = e.target.closest('.delete-oracle-note-btn');
        if (delBtn) {
          const id = delBtn.dataset.noteId;
          state.oracleNotes = state.oracleNotes.filter(n => n.id !== id);
          showToast('저장된 예언을 삭제했습니다.', 'info');
          renderRightPanel();
          return;
        }
        const jumpBtn = e.target.closest('.note-jump-stock-btn');
        if (jumpBtn) {
          jumpToStock(jumpBtn.dataset.noteStock);
        }
      });

      document.getElementById('btn-clear-oracle-notes').addEventListener('click', () => {
        if (state.oracleNotes.length === 0) return;
        state.oracleNotes = [];
        showToast('예언 노트를 모두 비웠습니다.', 'info');
        renderRightPanel();
      });

      document.getElementById('news-feed-list').addEventListener('click', (e) => {
        const delBtn = e.target.closest('.delete-news-btn');
        if (delBtn) {
          e.stopPropagation();
          const idx = parseInt(delBtn.dataset.newsIdx, 10);
          if (!Number.isNaN(idx) && idx >= 0 && idx < state.news.length) {
            state.news.splice(idx, 1);
            showToast('공시를 삭제했습니다.', 'info');
            renderRightPanel();
          }
          return;
        }
        const card = e.target.closest('.news-stock-card');
        if (!card) return;
        jumpToStock(card.dataset.newsStock);
      });

      document.getElementById('btn-clear-news').addEventListener('click', () => {
        if (state.news.length === 0) return;
        state.news = [];
        state.newsPage = 1;
        showToast('뉴스 공시를 모두 삭제했습니다.', 'info');
        renderRightPanel();
      });

      document.getElementById('open-orders-list').addEventListener('click', (e) => {
        const btn = e.target.closest('.cancel-order-btn');
        if (!btn) return;
        const id = btn.dataset.cancelOrder;
        state.limitOrders = state.limitOrders.filter(o => o.id !== id);
        showToast('지정가 예약 주문을 취소했습니다.', 'info');
        renderRightPanel();
      });
    }

    const MAX_BET = 1000000000;

    function getValidatedBet() {
      const input = document.getElementById('input-bet-amount');
      let bet = Math.floor(Number(input.value) || 0);
      if (bet <= 0) {
        SoundFX.error();
        showToast('베팅 금액을 입력하세요.', 'warn');
        return null;
      }
      if (bet > MAX_BET) {
        bet = MAX_BET;
        input.value = MAX_BET;
        showToast('최대 베팅 한도는 10.0억원입니다.', 'warn');
      }
      if (bet > state.cash) {
        SoundFX.error();
        showToast('보유 현금이 부족합니다.', 'warn');
        return null;
      }
      return bet;
    }

    function playDice(mode, pickVal) {
      const bet = getValidatedBet();
      if (!bet) return;

      state.cash -= bet;
      const roll = Math.floor(Math.random() * 6) + 1;
      const diceIcons = ['', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
      document.getElementById('dice-face').textContent = diceIcons[roll];

      let won = false;
      let mult = 0;
      if (mode === 'ODD') {
        won = roll % 2 === 1;
        mult = 1.9;
      } else if (mode === 'EVEN') {
        won = roll % 2 === 0;
        mult = 1.9;
      } else if (mode === 'EXACT') {
        won = roll === pickVal;
        mult = 5.5;
      }

      const badge = document.getElementById('dice-result-badge');
      if (won) {
        const payout = Math.round(bet * mult);
        state.cash += payout;
        badge.textContent = `눈 ${roll} 당첨! +${formatKRW(payout - bet)}`;
        badge.className = 'text-xs font-bold text-red-400';
        SoundFX.buy();
        showToast(`🎲 주사위 적중! ${formatKRW(payout)} 획득`, 'buy');
      } else {
        badge.textContent = `눈 ${roll} 꽝 (-${formatKRW(bet)})`;
        badge.className = 'text-xs font-bold text-blue-400';
        SoundFX.sell();
      }
      renderAll();
    }

    function renderLottoGrid() {
      const grid = document.getElementById('lotto-grid');
      if (!grid) return;
      grid.innerHTML = Array.from({ length: 45 }, (_, i) => {
        const num = i + 1;
        const picked = state.lottoPicked.includes(num);
        return `<button data-lotto="${num}" class="lotto-num-btn py-1 rounded text-[11px] font-bold transition ${
          picked ? 'bg-amber-500 text-slate-950 shadow' : 'bg-card hover:bg-slate-700 text-gray-300 border border-border'
        }">${num}</button>`;
      }).join('');
      const label = document.getElementById('lotto-picked-label');
      label.textContent = state.lottoPicked.length > 0
        ? `${state.lottoPicked.slice().sort((a, b) => a - b).join(', ')} (${state.lottoPicked.length}/6)`
        : '없음 (0/6)';
    }

    function bindGambleEvents() {
      document.querySelectorAll('.quick-bet-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const val = Math.min(MAX_BET, parseInt(btn.dataset.bet, 10));
          document.getElementById('input-bet-amount').value = val;
        });
      });

      document.getElementById('panel-gamble').addEventListener('click', (e) => {
        const subBtn = e.target.closest('.gamble-subtab-btn');
        if (subBtn) {
          state.gambleTab = subBtn.dataset.gambletab;
          renderRightPanel();
          return;
        }

        const gachaBtn = e.target.closest('.gacha-pull-btn');
        if (gachaBtn) {
          const tier = GACHA_TIERS.find(t => t.id === gachaBtn.dataset.gachaTier);
          const count = parseInt(gachaBtn.dataset.gachaCnt, 10) || 1;
          if (!tier) return;
          const totalCost = tier.cost * count;
          if (state.cash < totalCost) {
            SoundFX.error();
            showToast(`자금이 부족합니다! (${formatKRW(totalCost)} 필요)`, 'warn');
            return;
          }
          state.cash -= totalCost;
          if (!state.flexStats) state.flexStats = { bioAge: 30, totalSpent: 0, counts: {} };
          state.flexStats.totalSpent += totalCost;
          if (!state.gachaMedals) state.gachaMedals = [];
          if (!state.gachaHistory) state.gachaHistory = [];

          let totalCashBack = 0;
          let totalOracle = 0;
          let newMedalCount = 0;
          const trashNames = ['구겨진 영수증', '유통기한 지난 컵라면', '고장난 계산기', '빈 깡통', '작동 안 하는 USB'];

          for (let i = 0; i < count; i++) {
            const r = Math.random();
            if (r < 0.07) {
              const unowned = GACHA_MEDALS.filter(m => !state.gachaMedals.includes(m.id));
              if (unowned.length > 0) {
                const m = pick(unowned);
                state.gachaMedals.push(m.id);
                newMedalCount += 1;
                state.gachaHistory.unshift({ isJackpot: true, text: `[${tier.name}] 🏆 전설 훈장 획득: ${m.icon} ${m.name}!` });
              } else {
                const bonus = Math.round(tier.cost * 3);
                totalCashBack += bonus;
                state.gachaHistory.unshift({ isJackpot: true, text: `[${tier.name}] 💰 훈장 중복 페이백 3배 (+${formatKRW(bonus)})` });
              }
            } else if (r < 0.20) {
              const sel = getStock(state.selectedStockId);
              if (sel) {
                const mult = 1 + (tier.pumpMin + Math.random() * (tier.pumpMax - tier.pumpMin));
                sel.prevPrice = sel.price;
                sel.price = roundAssetPrice(sel.price * mult, sel.price);
                sel.history.push(sel.price);
                if (sel.history.length > 45) sel.history.shift();
                state.gachaHistory.unshift({ isJackpot: true, text: `[${tier.name}] ⚡ ${sel.name} 즉시 +${Math.round((mult - 1) * 100)}% 펌핑!` });
              }
            } else if (r < 0.45) {
              const tok = randInt(tier.oracleMin, tier.oracleMax);
              totalOracle += tok;
              state.gachaHistory.unshift({ isJackpot: true, text: `[${tier.name}] 🔮 예지권 +${tok}개 획득!` });
            } else if (r < 0.68) {
              const mult = Math.random() < 0.25 ? (2 + Math.random() * 1.5) : (0.4 + Math.random() * 0.8);
              const prize = Math.round(tier.cost * mult);
              totalCashBack += prize;
              state.gachaHistory.unshift({ isJackpot: mult >= 1.5, text: `[${tier.name}] 💵 현금 페이백 ${mult.toFixed(1)}배 (+${formatKRW(prize)})` });
            } else {
              state.gachaHistory.unshift({ isJackpot: false, text: `[${tier.name}] 🗑️ 꽝 (${pick(trashNames)})` });
            }
          }
          state.cash += totalCashBack;
          state.oracleTokens += totalOracle;
          if (state.gachaHistory.length > 12) state.gachaHistory = state.gachaHistory.slice(0, 12);

          SoundFX.buy();
          if (count === 1) {
            showToast(state.gachaHistory[0].text, state.gachaHistory[0].isJackpot ? 'buy' : 'info');
          } else {
            showToast(`🎁 ${tier.name} 10연차 완료! 예지권 +${totalOracle} · 페이백 ${formatKRW(totalCashBack)} · 훈장 +${newMedalCount}`, 'buy');
          }
          renderAll();
          return;
        }
      });

      document.getElementById('btn-dice-odd').addEventListener('click', () => playDice('ODD'));
      document.getElementById('btn-dice-even').addEventListener('click', () => playDice('EVEN'));
      document.querySelectorAll('.dice-num-btn').forEach(btn => {
        btn.addEventListener('click', () => playDice('EXACT', parseInt(btn.dataset.dicenum, 10)));
      });

      document.getElementById('lotto-grid').addEventListener('click', (e) => {
        const btn = e.target.closest('.lotto-num-btn');
        if (!btn) return;
        const num = parseInt(btn.dataset.lotto, 10);
        const idx = state.lottoPicked.indexOf(num);
        if (idx !== -1) {
          state.lottoPicked.splice(idx, 1);
        } else if (state.lottoPicked.length < 6) {
          state.lottoPicked.push(num);
        } else {
          showToast('번호는 최대 6개까지 선택할 수 있습니다.', 'warn');
          return;
        }
        renderLottoGrid();
      });

      document.getElementById('btn-lotto-auto').addEventListener('click', () => {
        const pool = Array.from({ length: 45 }, (_, i) => i + 1);
        const picked = [];
        while (picked.length < 6) {
          const r = Math.floor(Math.random() * pool.length);
          picked.push(pool.splice(r, 1)[0]);
        }
        state.lottoPicked = picked.sort((a, b) => a - b);
        renderLottoGrid();
      });

      document.getElementById('btn-lotto-play').addEventListener('click', () => {
        if (state.lottoPicked.length !== 6) {
          SoundFX.error();
          showToast('로또 번호 6개를 먼저 선택하거나 자동 버튼을 누르세요.', 'warn');
          return;
        }
        const bet = getValidatedBet();
        if (!bet) return;

        state.cash -= bet;
        const pool = Array.from({ length: 45 }, (_, i) => i + 1);
        const drawn = [];
        while (drawn.length < 6) {
          const r = Math.floor(Math.random() * pool.length);
          drawn.push(pool.splice(r, 1)[0]);
        }
        drawn.sort((a, b) => a - b);

        const matches = state.lottoPicked.filter(n => drawn.includes(n));
        const multMap = { 2: 1.5, 3: 3, 4: 10, 5: 50, 6: 500 };
        const mult = multMap[matches.length] || 0;
        const payout = Math.round(bet * mult);
        if (payout > 0) state.cash += payout;

        const resBox = document.getElementById('lotto-result-box');
        resBox.classList.remove('hidden');
        resBox.innerHTML = `
          <div class="text-gray-300">당첨번호: <strong class="text-white">${drawn.join(', ')}</strong></div>
          <div class="${payout > 0 ? 'text-red-400 font-bold' : 'text-blue-400'}">
            ${matches.length}개 일치 (${matches.length > 0 ? matches.join(', ') : '없음'}) → ${payout > 0 ? `+${formatKRW(payout)} 당첨!` : '낙첨'}
          </div>
        `;
        if (payout > 0) {
          SoundFX.buy();
          showToast(`🎫 로또 ${matches.length}개 일치! ${formatKRW(payout)} 당첨`, 'buy');
        } else {
          SoundFX.sell();
        }
        renderAll();
      });
    }

    window.onload = () => {
      let restored = false;
      try {
        const rawAuto = localStorage.getItem('sanghanga_mvp_autosave_v2');
        if (rawAuto) {
          state = hydrateGameState(JSON.parse(rawAuto));
          restored = true;
        }
      } catch (e) {
        console.warn('Auto-restore skipped:', e);
      }
      if (!restored) {
        state = createInitialState();
        state.upcomingEvents = prepareNextDayEvents(state.day + 1);
        state.upcomingEvent = state.upcomingEvents[0] || null;
      }
      bindEvents();
      bindGambleEvents();
      renderLottoGrid();
      renderAll();
      if (restored) {
        showToast(`💾 저장된 ${state.day}개월차 진행 상황을 자동으로 불러왔습니다.`, 'info');
      }
      window.addEventListener('beforeunload', () => {
        try {
          if (state && Array.isArray(state.stocks)) {
            localStorage.setItem('sanghanga_mvp_autosave_v2', JSON.stringify({
              app: 'SANGHANGA_LIFE_MVP',
              version: 2,
              savedAt: new Date().toISOString(),
              state: {
                ...state,
                date: state.date instanceof Date && !Number.isNaN(state.date.getTime())
                  ? state.date.toISOString()
                  : new Date().toISOString()
              }
            }));
          }
        } catch (e) {}
      });
    };
