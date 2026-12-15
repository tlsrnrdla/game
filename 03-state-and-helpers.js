    // ==========================================
    // 3. Application State
    // ==========================================
    let state = {};
    let priceChart = null;
    let autoplayTimer = null;

    function createInitialState() {
      const fx = 1380;
      const MEGACAP_CAPS = {
        u1: 4400e12, u2: 4600e12, u25: 4200e12, u29: 2800e12,
        u30: 2100e12, u31: 3100e12, u26: 1400e12, n13: 1350e12, n16: 1200e12,
        u11: 1450e12, n33: 1380e12, k1: 450e12, k2: 135e12
      };
      const CRYPTO_SUPPLIES = {
        cr1: 21000000, cr2: 120000000, cr3: 470000000, cr4: 57000000000, cr5: 147000000000
      };
      const stocks = STOCK_TEMPLATES.map((t, idx) => {
        const price = t.basePriceUsd ? Math.round(t.basePriceUsd * fx / 100) * 100 : t.basePrice;
        let totalShares = null;
        if (t.market === 'CRYPTO') {
          totalShares = CRYPTO_SUPPLIES[t.id] || 1000000000;
        } else if (['METAPHYSICS', 'DATING_2D', 'INTERSTELLAR', 'SUBSPACE_TRADE'].includes(t.sector)) {
          totalShares = (2 + ((idx * 7 + 3) % 16)) * 1e12;
        } else if (t.market !== 'COMMODITY' && t.market !== 'FX' && t.market !== 'AGRI') {
          let targetCap;
          if (MEGACAP_CAPS[t.id]) {
            targetCap = MEGACAP_CAPS[t.id];
          } else if (t.market === 'NASDAQ' || t.market === 'NYSE') {
            targetCap = (80 + ((idx * 37) % 520)) * 1e12;
          } else {
            targetCap = (8 + ((idx * 19) % 85)) * 1e12;
          }
          totalShares = Math.max(1000000, Math.round(targetCap / Math.max(1000, price)));
        }
        const history = [];
        let p = price;
        for (let i = 0; i < 20; i++) {
          history.unshift(p);
          const step = 1 + (Math.random() - 0.5) * t.vol;
          p = roundAssetPrice(p / step, price);
        }
        const initRev = totalShares ? Math.max(1000000, Math.round(price * totalShares * (0.004 + Math.random() * 0.004))) : 0;
        const initCorpCash = totalShares ? Math.round(initRev * (2 + Math.random() * 4)) : 0;
        return {
          ...t,
          price,
          totalShares,
          monthlyRev: initRev,
          corpCash: initCorpCash,
          synergyBonus: 0,
          mergedCount: 0,
          prevPrice: history[history.length - 2] || price,
          history,
          flash: null
        };
      });

      return {
        day: 1,
        date: new Date(2026, 0, 2),
        cash: INITIAL_CASH,
        macro: { rate: 3.25, fx },
        sectors: Object.fromEntries(Object.entries(SECTORS).map(([k, v], idx) => [k, {
          ...v,
          cycleScore: v.cycle ? v.cycle * 0.45 : 0,
          wavePhase: +(idx * 0.7 + Math.random() * 1.5).toFixed(2),
          waveSpeed: +(0.22 + (idx % 5) * 0.045).toFixed(3)
        }])),
        stocks,
        holdings: {},
        limitOrders: [],
        removedStockIds: [],
        activeStories: [],
        news: [
          { day: 1, dateStr: '2026.01', tag: '개장', title: '2026년 증시 개장 — 빚 1,000만 원에서 시작하는 상한가 챌린지!', desc: '초기 자금 1,000만 원은 은행 대출금입니다. 빚을 청산하고 억·조·경·해·무량대수로 도약하세요!' }
        ],
        selectedStockId: 'k1',
        marketFilter: 'ALL',
        sectorFilter: 'ALL',
        searchQuery: '',
        orderMode: 'MARKET',
        qtyBasis: 'BUY',
        rightTab: 'portfolio',
        lottoPicked: [],
        newsFilter: 'ALL',
        newsPage: 1,
        oracleTokens: 2,
        oracleRevealed: false,
        oracleNotes: [],
        upcomingEvent: null,
        upcomingEvents: [],
        futureEventQueue: {},
        megaRadarResult: null,
        positions: [],
        selectedLeverage: 2,
        selectedTpPct: 0,
        selectedSlPct: 0,
        loan: INITIAL_CASH,
        prevNetWorth: 0,
        favorites: loadFavorites(),
        ownedShopItems: [],
        shopTab: 'BUFFS',
        cosmicStage: 0,
        gateStage: 0,
        cosmicRaidDay: 0,
        gateRaidDay: 0,
        gambleTab: 'DICE',
        gachaMedals: [],
        gachaHistory: [],
        flexStats: { bioAge: 30, totalSpent: 0, counts: {} },
        reTab: 'CITY',
        realEstate: G20_LAND_TEMPLATES.map(l => {
          const defaultCrops = { farm_smart: 'ag6', farm_hanwoo: 'ag11', farm_coffee: 'ag4', farm_grain: 'ag2', farm_wine: 'ag10', farm_orbital: 'ag23' };
          const farmAffinities = { farm_smart: 'BIO', farm_hanwoo: 'SPECIALTY', farm_coffee: 'TROPICAL', farm_grain: 'GRAIN', farm_wine: 'SPECIALTY', farm_orbital: 'BIO' };
          const defCrop = defaultCrops[l.id] || 'ag1';
          return {
            ...l,
            price: l.basePrice,
            prevPrice: l.basePrice,
            owned: 0,
            avgPrice: 0,
            cropStockId: l.category === 'FARM' ? defCrop : undefined,
            affinityGroup: l.category === 'FARM' ? (farmAffinities[l.id] || 'GRAIN') : undefined,
            cropAlloc: l.category === 'FARM' ? [{ stockId: defCrop, units: 0 }] : undefined,
            prepMonths: l.category === 'FARM' ? 0 : undefined,
            buildings: l.category === 'CITY' ? { large: 0, landmark: 0, mega: 0 } : undefined
          };
        }),
        reSearchQuery: '',
        reBatchSize: 1,
        sectorCycleDays: { IT: 5, AI: 5, METAPHYSICS: 6, DATING_2D: 6, INTERSTELLAR: 6, SUBSPACE_TRADE: 6 },
        stockMomentum: {},
        marketMomentum: null,
        memos: loadMemos()
      };
    }

    function loadMemos() {
      try {
        const raw = localStorage.getItem('sanghanga_mvp_memos');
        return raw ? JSON.parse(raw) : {};
      } catch {
        return {};
      }
    }

    function loadFavorites() {
      try {
        const raw = localStorage.getItem('sanghanga_mvp_favorites');
        return raw ? JSON.parse(raw) : [];
      } catch {
        return [];
      }
    }

    function toggleFavorite(stockId) {
      if (!stockId) return;
      const idx = state.favorites.indexOf(stockId);
      if (idx >= 0) {
        state.favorites.splice(idx, 1);
      } else {
        state.favorites.push(stockId);
      }
      saveFavorites();
    }

    function saveFavorites() {
      try {
        localStorage.setItem('sanghanga_mvp_favorites', JSON.stringify(state.favorites));
      } catch {}
    }

    function saveMemos() {
      try {
        localStorage.setItem('sanghanga_mvp_memos', JSON.stringify(state.memos));
      } catch {}
    }

    // ==========================================
    // 4. Formatting & Helpers
    // ==========================================
    function escapeHtml(val) {
      return String(val ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    function formatKRW(n) {
      if (n === Infinity) return '∞(한계초과)원';
      if (n === -Infinity) return '-∞원';
      if (!Number.isFinite(n)) return '0원';
      const sign = n < 0 ? '-' : '';
      const abs = Math.abs(n);
      if (abs >= 1e72) {
        const exp = Math.floor(Math.log10(abs));
        const mantissa = (abs / Math.pow(10, exp)).toFixed(2);
        return `${sign}${mantissa}×10^${exp}원`;
      }
      const units = [
        { val: 1e68, label: '무량대수' },
        { val: 1e64, label: '불가사의' },
        { val: 1e60, label: '나유타' },
        { val: 1e56, label: '아승기' },
        { val: 1e52, label: '항하사' },
        { val: 1e48, label: '극' },
        { val: 1e44, label: '재' },
        { val: 1e40, label: '정' },
        { val: 1e36, label: '간' },
        { val: 1e32, label: '구' },
        { val: 1e28, label: '양' },
        { val: 1e24, label: '자' },
        { val: 1e20, label: '해' },
        { val: 1e16, label: '경' },
        { val: 1e12, label: '조' },
        { val: 1e8,  label: '억' }
      ];
      for (const u of units) {
        if (abs >= u.val) {
          return `${sign}${(abs / u.val).toFixed(1)}${u.label}원`;
        }
      }
      return `${sign}${Math.round(abs).toLocaleString('ko-KR')}원`;
    }

    function formatDate(d) {
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      return `${y}년 ${m}월`;
    }

    function getStock(id) {
      return state.stocks.find(s => s.id === id);
    }

    function calcStockValue() {
      let total = 0;
      for (const [id, h] of Object.entries(state.holdings)) {
        const s = getStock(id);
        if (s && h.qty > 0) total += s.price * h.qty;
      }
      return total;
    }

    function calcPositionsEquity() {
      let total = 0;
      for (const p of state.positions) {
        const s = getStock(p.stockId);
        if (!s || !Number.isFinite(p.qty) || !Number.isFinite(p.margin)) continue;
        const pnl = p.side === 'LONG'
          ? (s.price - p.entryPrice) * p.qty
          : (p.entryPrice - s.price) * p.qty;
        if (Number.isFinite(pnl)) total += Math.max(0, p.margin + pnl);
      }
      return total;
    }

    function calcLandBuildingsValue(l) {
      if (!l || l.category !== 'CITY' || !l.buildings) return 0;
      let total = 0;
      for (const [bKey, spec] of Object.entries(CITY_BUILDINGS)) {
        const cnt = l.buildings[bKey] || 0;
        if (cnt > 0) total += Math.round(l.price * spec.reqUnits * spec.valMult) * cnt;
      }
      return total;
    }

    function getCropYieldMult(crop) {
      if (!crop || !crop.basePrice || crop.basePrice <= 0) return 1;
      const agriStocks = state.stocks.filter(st => st.market === 'AGRI' && st.basePrice > 0);
      if (agriStocks.length === 0) return Math.max(0.45, Math.min(3.5, crop.price / crop.basePrice));
      const avgRatio = agriStocks.reduce((acc, st) => acc + (st.price / st.basePrice), 0) / agriStocks.length;
      const rel = avgRatio > 0 ? (crop.price / crop.basePrice) / avgRatio : 1;
      return Math.max(0.45, Math.min(3.5, rel));
    }

    function syncFarmAlloc(l) {
      if (!l || l.category !== 'FARM') return [];
      const agriIds = new Set(state.stocks.filter(s => s.market === 'AGRI').map(s => s.id));
      const fallbackId = l.cropStockId && agriIds.has(l.cropStockId) ? l.cropStockId : 'ag1';
      if (!Array.isArray(l.cropAlloc) || l.cropAlloc.length === 0) {
        l.cropAlloc = [{ stockId: fallbackId, units: Math.max(0, l.owned || 0) }];
      }
      const cleaned = [];
      const seen = new Set();
      for (const item of l.cropAlloc) {
        if (!item || !agriIds.has(item.stockId) || seen.has(item.stockId)) continue;
        seen.add(item.stockId);
        cleaned.push({ stockId: item.stockId, units: Math.max(0, Math.floor(item.units || 0)) });
        if (cleaned.length >= 4) break;
      }
      if (cleaned.length === 0) cleaned.push({ stockId: fallbackId, units: Math.max(0, l.owned || 0) });
      const target = Math.max(0, Math.floor(l.owned || 0));
      let total = cleaned.reduce((a, b) => a + b.units, 0);
      if (total < target) {
        cleaned[0].units += (target - total);
      } else if (total > target) {
        let excess = total - target;
        for (let i = cleaned.length - 1; i >= 0 && excess > 0; i--) {
          const take = Math.min(cleaned[i].units, excess);
          cleaned[i].units -= take;
          excess -= take;
        }
      }
      l.cropAlloc = cleaned;
      l.cropStockId = cleaned[0].stockId;
      return l.cropAlloc;
    }

    function calcLandMonthlyIncome(l) {
      if (!l) return 0;
      let income = 0;
      if (l.owned > 0) {
        if (l.category === 'FARM') {
          const allocs = syncFarmAlloc(l);
          const prepMult = (l.prepMonths || 0) > 0 ? 0.5 : 1.0;
          let farmIncome = 0;
          for (const sl of allocs) {
            if (sl.units <= 0) continue;
            const crop = getStock(sl.stockId);
            const cropRatio = getCropYieldMult(crop);
            const affMult = (crop && l.affinityGroup && crop.agriGroup === l.affinityGroup) ? 1.15 : 1.0;
            farmIncome += l.price * sl.units * l.yieldRate * 6 * cropRatio * affMult;
          }
          income += Math.round(farmIncome * prepMult);
        } else {
          income += Math.round(l.price * l.owned * l.yieldRate * 6);
        }
      }
      if (l.category === 'CITY' && l.buildings) {
        for (const [bKey, spec] of Object.entries(CITY_BUILDINGS)) {
          const cnt = l.buildings[bKey] || 0;
          if (cnt > 0) {
            income += Math.round(l.price * spec.reqUnits * l.yieldRate * 6 * spec.rentMult) * cnt;
          }
        }
      }
      return income;
    }

    function calcRealEstateValue() {
      return state.realEstate.reduce((sum, l) => {
        const landVal = l.owned > 0 ? l.price * l.owned : 0;
        const bldVal = calcLandBuildingsValue(l);
        return sum + landVal + bldVal;
      }, 0);
    }

    function formatShares(n) {
      if (!n || !Number.isFinite(n)) return '-';
      if (n >= 1e72) {
        const exp = Math.floor(Math.log10(n));
        return `${(n / Math.pow(10, exp)).toFixed(2)}×10^${exp}주`;
      }
      const units = [
        { val: 1e68, label: '무량대수' }, { val: 1e64, label: '불가사의' },
        { val: 1e60, label: '나유타' },   { val: 1e56, label: '아승기' },
        { val: 1e52, label: '항하사' },   { val: 1e48, label: '극' },
        { val: 1e44, label: '재' },       { val: 1e40, label: '정' },
        { val: 1e36, label: '간' },       { val: 1e32, label: '구' },
        { val: 1e28, label: '양' },       { val: 1e24, label: '자' },
        { val: 1e20, label: '해' },       { val: 1e16, label: '경' },
        { val: 1e12, label: '조' },       { val: 1e8,  label: '억' },
        { val: 1e4,  label: '만' }
      ];
      for (const u of units) {
        if (n >= u.val) return `${(n / u.val).toFixed(1)}${u.label}주`;
      }
      return `${Math.round(n).toLocaleString('ko-KR')}주`;
    }

    function getStakePct(s, qty) {
      if (!s || !s.totalShares || !qty || qty <= 0) return 0;
      return Math.min(100, (qty / s.totalShares) * 100);
    }

    function isMajorityOwner(s, qty) {
      return !!(s && s.totalShares && qty >= s.totalShares * 0.51);
    }

    const SHOP_ITEMS = [
      { id: 'shop_car',     type: 'BUFF', icon: '🏎️', name: '한정판 하이퍼카 컬렉션',          price: 500000000,               desc: '전 보유 현물 월간 상승 탄력 +0.1% 추가' },
      { id: 'shop_tower',   type: 'BUFF', icon: '🏢', name: '여의도 프라이빗 트레이딩 타워',   price: 5000000000,              desc: '매달 초 🔮 예지권 +1개 자동 충전' },
      { id: 'shop_island',  type: 'BUFF', icon: '🏝️', name: '태평양 프라이빗 아일랜드',       price: 50000000000,             desc: 'G20 보유 토지 월세 수익 +25% 영구 증가' },
      { id: 'shop_jet',     type: 'BUFF', icon: '✈️', name: '초음속 전용기 걸프스트림 X',     price: 300000000000,            desc: '은행 대출 금리 50% 영구 할인' },
      { id: 'shop_sat',     type: 'BUFF', icon: '🛰️', name: '궤도 전용 양자 트레이딩 위성',   price: 5000000000000,           desc: '매달 🔮 예지권 +2개 추가 충전 & 롱/숏 강제청산 -95%로 완화' },
      { id: 'shop_moon',    type: 'BUFF', icon: '🏰', name: '달 표면 아르테미스 기지',        price: 100000000000000,         desc: '분기 현물 배당금 +50% 영구 증액' },
      { id: 'shop_ark',     type: 'BUFF', icon: '🌌', name: '성간 워프 기함 노아의 방주',     price: 5000000000000000,        desc: '성간 물질·아차원 무역 월간 상승 탄력 +1.5% 추가' },
      { id: 'shop_planet',  type: 'BUFF', icon: '🪐', name: '테라포밍 수도 행성 뉴 서울',     price: 100000000000000000,      desc: 'G20 보유 토지 월세 수익 2배(×2.0)' },
      { id: 'shop_cbank',   type: 'BUFF', icon: '🌀', name: '다중우주 중앙은행 지분 100%',    price: 100000000000000000000,   desc: '매달 보유 현금의 2.5% 초월 이자 자동 입금' }
    ];

    const NIGHTLIFE_ITEMS = [
      {
        id: 'flex_room_after', icon: '🥃', category: 'NIGHT',
        name: '강남 하이엔드 멤버십 룸 2차', price: 5000000,
        desc: '지문 인식으로만 들어가는 어두운 룸에서 미니스커트 차림의 텐프로 에이스 파트너를 무릎에 앉혀 속옷에 팁을 찔러준 뒤, 호텔로 끌고 가 거침없는 섹스로 2차를 마무리합니다.',
        toasts: [
          '🥃 어두운 룸 구석에서 시작된 노골적인 애무… 호텔 방 문이 닫히자마자 짐승처럼 2차 섹스에 돌입했습니다!',
          '🥃 팁이 꽂힐 때마다 대담하게 허리를 감아오는 텐프로 에이스… 오늘 밤은 체면 따위 개나 줬습니다.'
        ]
      },
      {
        id: 'flex_treat', icon: '🥩', category: 'NIGHT',
        name: '오마카세 & 비밀 룸 2차 풀코스', price: 10000000,
        desc: '최고급 오마카세로 알코올을 채운 뒤, 커튼 쳐진 2차 밀실 룸에서 란제리 차림 호스티스들과 양주 병째 들이키며 난잡하고 거침없는 섹스로 밤을 보냅니다.',
        toasts: [
          '🥩 밀실 소파 위, 찢어지듯 흘러내린 어깨끈과 진동하는 체취… 호스티스들과의 2차 밤이 아침까지 불타올랐습니다!',
          '🥩 돈 다발 앞에서 한없이 대담해진 호스티스들… 술과 쾌락에 절어 룸 바닥을 뒹굴었습니다.'
        ]
      },
      {
        id: 'flex_strip_vip', icon: '💸', category: 'NIGHT',
        name: 'VIP 폴댄스 클럽 현금 다발 투척', price: 15000000,
        desc: '5만 원권 현금 다발을 스트립 댄서의 가터벨트에 꽂아주고, 무대 뒤 VIP 밀실로 데려가 땀이 식기 전에 노골적이고 아찔한 섹스를 즐깁니다.',
        toasts: [
          '💸 지폐 비를 맞으며 당신의 무릎 위에서 허리를 흔들던 댄서… VIP 밀실로 끌고 들어가 밤새 탐닉했습니다!',
          '💸 현금 다발의 위력 앞에 무너진 댄서의 이성, 돈으로 산 가장 천박하고 짜릿한 밤이었습니다.'
        ]
      },
      {
        id: 'flex_ryokan', icon: '♨️', category: 'NIGHT',
        name: '프라이빗 노천 온천 료칸 1박', price: 25000000,
        desc: '외부와 단절된 온천 료칸에서 미녀 종업원과 유카타를 확 벗어던지고, 김이 자욱한 노천탕과 다다미 이부자리에서 땀이 마를 새 없이 섹스를 즐기며 밤을 지새웁니다.',
        toasts: [
          '♨️ 뜨거운 온천수 속에서 여종업원의 젖은 몸을 안고 쉼 없이 몰아친 밤… 다다미방 문이 정오까지 열리지 않았습니다!',
          '♨️ 낮에는 도도하던 여종업원이 젖은 유카타를 풀고 달려들며, 밤새 거친 신음으로 료칸을 채웠습니다.'
        ]
      },
      {
        id: 'flex_date', icon: '🌹', category: 'NIGHT',
        name: '5천만 펜트하우스 관능 데이트', price: 50000000,
        desc: '최고층 펜트하우스 자쿠지에서 매혹적인 톱 인플루언서와 샴페인에 취해 실크 가운을 벗어던지고, 킹사이즈 침대 시트가 흠뻑 젖을 때까지 밤새 격정적인 섹스를 벌입니다.',
        toasts: [
          '🌹 자쿠지에서 침대까지 톱 인플루언서와 뒤엉킨 격정적인 밤… 체크아웃 시간을 넘겨 시트 위를 뒹굴었습니다!',
          '🌹 바닥에 나뒹구는 란제리와 빈 샴페인 병, 팔로워 수십만의 여신이 당신 아래서 이성을 잃고 신음했습니다.',
          '🌹 거친 숨결이 펜트하우스를 가득 채운 새벽, 헝클어진 머리칼 사이로 아찔한 여운을 만끽했습니다.'
        ]
      },
      {
        id: 'flex_hotel_pool', icon: '💦', category: 'NIGHT',
        name: '5성급 풀스위트 샴페인 바디샷', price: 80000000,
        desc: '도심 야경이 통창으로 펼쳐지는 5성급 풀스위트에서 글래머러스한 파티 모델의 맨몸에 샴페인을 부어 핥아 마신 뒤, 풀사이드에서 그대로 대담한 섹스로 이어갑니다.',
        toasts: [
          '💦 파티 모델의 맨살을 타고 흐르는 차가운 샴페인과 뜨거운 혀끝… 풀사이드 위에서 거침없이 뒤엉켰습니다!',
          '💦 통창 너머 도시의 야경을 배경으로 모델과 벌인 대담한 정사, 도덕도 체면도 내던진 광기의 밤이었습니다.'
        ]
      },
      {
        id: 'flex_yacht_party', icon: '🛥️', category: 'NIGHT',
        name: '한강·해운대 시크릿 선상 비키니 파티', price: 150000000,
        desc: '초호화 요트를 통대관해 손바닥만 한 비키니 차림의 모델·인플루언서들에게 샴페인을 뿌려대며, 갑판에서 선실 침대까지 이어지는 발칙한 선상 섹스 파티를 엽니다. (8% 찌라시)',
        oracleChance: 0.08,
        toasts: [
          '🛥️ 젖어서 적나라해진 비키니와 샴페인 샤워! 모델들과 선실 침대를 돌며 밤새 짐승처럼 놀아났습니다!',
          '🛥️ 파도에 흔들리는 선실 안에서 얽힌 맨살들… 돈으로 산 가장 천박하고 아찔한 선상 난장이었습니다.'
        ]
      },
      {
        id: 'flex_host_club', icon: '🍾', category: 'NIGHT',
        name: '청담동 시크릿 버니걸 프라이빗 쇼', price: 300000000,
        desc: '바니걸 망사 스타킹 차림의 전속 모델들이 오직 당신 한 명만을 위해 시크릿 룸에서 아찔한 스트립 쇼와 1:다 농밀한 섹스 시중을 펼칩니다. (9% 찌라시)',
        oracleChance: 0.09,
        toasts: [
          '🍾 찢어진 망사 스타킹과 테이블 위의 샴페인 병… 청담동 지하 밀실에서 모델들의 육체 시중을 독점했습니다!',
          '🍾 조명이 꺼지고 시작된 1:다 프라이빗 난교 직전의 밤, 숨 막히는 유혹에 정신이 혼미해졌습니다.'
        ]
      },
      {
        id: 'flex_party', icon: '🥂', category: 'NIGHT',
        name: '청담 VIP 시크릿 풀파티', price: 500000000,
        desc: '드레스코드 "시스루 & T팬티"로 루프탑 풀을 통째로 빌려, 물에 젖은 톱모델·셀럽들과 대담한 바디 터치와 섹스가 난무하는 퇴폐적 밤샘 파티를 엽니다. (10% 찌라시)',
        oracleChance: 0.10,
        toasts: [
          '🥂 T팬티와 시스루 너머로 적나라하게 비치는 몸짓! 청담동의 가장 천박하고 뜨거운 섹스 풀파티였습니다!',
          '🥂 풀사이드 선베드마다 신음 소리가 새어 나오던 VIP 커튼 뒤… 오늘 밤은 완전히 타락했습니다.'
        ]
      },
      {
        id: 'flex_yojeong', icon: '🏮', category: 'NIGHT',
        name: 'VVIP 비밀 요정 출입', price: 500000000,
        desc: '정재계 거물들만 출입하는 비밀 요정 안채에서 저고리와 속치마까지 풀어헤친 전속 아가씨들과 밀실 섹스·술자리 유흥을 만끽합니다. (15% 찌라시)',
        oracleChance: 0.15,
        toasts: [
          '🏮 옷고름이 풀린 채 무릎 위에 올라앉아 술잔을 먹여주던 아가씨와 병풍 뒤에서 뜨거운 밤을 보냈습니다!',
          '🏮 금실 이불 위에서 땀에 젖어 뒤엉킨 비밀 요정의 밤… 정재계 극비 찌라시까지 덤으로 챙겼습니다.'
        ]
      },
      {
        id: 'flex_masquerade', icon: '🎭', category: 'NIGHT',
        name: '상류층 비밀 가면무도회 & 밀실', price: 1200000000,
        desc: '가면으로 얼굴만 가린 채 본디지·란제리 차림의 상류층 미녀들과 대저택 촛불 아래에서 이름도 모른 채 거침없이 섹스를 나누는 금기의 밤을 보냅니다. (12% 찌라시)',
        oracleChance: 0.12,
        toasts: [
          '🎭 가면 뒤에 숨은 채 촛불 꺼진 2층 침실로 끌려가 상류층 미녀들과 미친 듯이 몸을 섞었습니다!',
          '🎭 가죽 끈과 실크 스카프, 대저택 복도 끝까지 울려 퍼진 거친 신음에 이성의 끈이 완전히 끊어졌습니다.'
        ]
      },
      {
        id: 'flex_penthouse_party', icon: '🔥', category: 'NIGHT',
        name: '재벌 2세·톱모델 합동 펜트하우스 난장', price: 2000000000,
        desc: '대한민국 최상위 재벌 2세들과 톱모델들이 한자리에 모여, 외부 촬영 엄금 서약 아래 침실과 거실을 가리지 않고 밤새 섹스로 뒤엉키는 초호화 난장 파티를 엽니다. (10% 찌라시)',
        oracleChance: 0.10,
        toasts: [
          '🔥 거실 소파부터 욕조까지 성한 곳이 없던 펜트하우스… 아침에 눈을 뜨니 온몸이 립스틱과 땀 자국투성이였습니다!',
          '🔥 돈과 육체가 한데 뒤섞여 구르던 재벌가 비공개 난장, 세상에서 가장 저열하고 화끈한 밤을 보냈습니다.'
        ]
      },
      {
        id: 'flex_vip_match', icon: '💌', category: 'NIGHT',
        name: '상위 0.01% 시크릿 1:1 밀회', price: 3000000000,
        desc: '도도한 톱배우·슈퍼모델·재벌가 미녀들이 등록된 비공개 성인 매칭으로, 비밀 유지 각서 아래 오늘 밤 스위트룸 침대가 부서질 듯 격정적인 원나잇 섹스를 보냅니다. (12% 찌라시)',
        oracleChance: 0.12,
        toasts: [
          '💌 화면 속 청순하던 톱스타가 스위트룸 문이 잠기자마자 옷을 찢듯 벗어던지며 당신 아래서 울부짖었습니다!',
          '💌 비밀 각서에 사인한 직후 시작된 짐승 같은 원나잇… 다음 날 다리가 풀려 걷기 힘들 정도였습니다.'
        ]
      },
      {
        id: 'flex_bangkok_vip', icon: '🍸', category: 'NIGHT',
        name: '방콕 루프탑 펜트하우스 야간 풀코스', price: 5000000000,
        desc: '방콕 최고층 루프탑을 통째로 빌려 동남아·유럽 미녀들과 이국적인 야경 아래 술과 섹스에 취해 며칠째 침실을 나오지 않습니다. (12% 찌라시)',
        oracleChance: 0.12,
        toasts: [
          '🍸 땀으로 번들거리는 다국적 미녀들의 맨살… 방콕 스카이라인 아래에서 밤낮없이 정사를 벌였습니다!',
          '🍸 루프탑 인피니티 풀에서 시작된 노골적인 유희가 킹사이즈 침대 위 난장으로 이어졌습니다.'
        ]
      },
      {
        id: 'flex_scholarship_party', icon: '🎓', category: 'NIGHT',
        name: '장학재단 비밀 VVIP 접대', price: 7000000000,
        desc: '명문대 출신 미녀 재원들과 재단 후원 VIP들이 모이는 비공개 만찬 뒤, 시크릿 스위트룸에서 지적인 품격과 정반대되는 야하고 거침없는 섹스 애프터를 즐깁니다. (12% 찌라시)',
        oracleChance: 0.12,
        toasts: [
          '🎓 단정하던 명문대 재원들이 스위트룸 문이 닫히자마자 스타킹을 찢으며 달려드는 대담한 반전을 맛봤습니다!',
          '🎓 비밀 후원자 모임에서 흘러나온 고급 찌라시와 침대 위의 뜨거운 신음… 가장 배덕적이고 짜릿한 밤이었습니다.'
        ]
      },
      {
        id: 'flex_macau_vip', icon: '🎰', category: 'NIGHT',
        name: '마카오·모나코 황제 스위트 애프터', price: 8000000000,
        desc: '카지노 VVIP 플로어에서 수십억 칩을 딴 뒤, 세계 각국에서 날아온 슈퍼모델들을 황제 스위트룸 침대로 불러 모아 며칠 밤낮을 섹스에 빠집니다. (14% 찌라시)',
        oracleChance: 0.14,
        toasts: [
          '🎰 도박판의 아드레날린이 가시기도 전, 황제 침대 위에서 다국적 슈퍼모델들에게 둘러싸여 밤을 불태웠습니다!',
          '🎰 칩 대신 란제리가 바닥에 산처럼 쌓여가던 마카오의 VVIP 스위트, 진정한 황제의 타락을 맛봤습니다.'
        ]
      },
      {
        id: 'flex_agency_party', icon: '🎤', category: 'NIGHT',
        name: '대형 기획사 프라이빗 VIP 접대', price: 20000000000,
        desc: '대형 엔터사 대표의 비공개 초대로 톱 아이돌·배우·신인 모델 라인업이 총출동한 시크릿 펜트하우스에서 밤새 술과 섹스가 오가는 초호화 접대를 받습니다. (15% 찌라시)',
        oracleChance: 0.15,
        toasts: [
          '🎤 TV에서만 보던 톱스타들과 시크릿 펜트하우스에서 침대를 구르며 보낸 광란의 밤… 극비 찌라시까지 챙겼습니다!',
          '🎤 화려한 조명 뒤 비밀 아지트에서 이어진 은밀한 육체 접대, 밤새 침실의 열기가 식지 않았습니다.'
        ]
      },
      {
        id: 'flex_ideal_type', icon: '🧬', category: 'NIGHT',
        name: '커스텀 이상형 프라이빗 나이트', price: 20000000000,
        desc: '얼굴·바디 라인·볼륨감·신음 소리·침대 위 성적 취향까지 100% 내 판타지대로 빚어낸 이상형 파트너와 저택 침실에서 밤새 섹스의 한계를 시험합니다.',
        toasts: [
          '🧬 상상만 하던 가장 저열하고 노골적인 성적 판타지가 눈앞에서 현실이 되어, 밤새 침대가 비명을 질렀습니다!',
          '🧬 오직 당신의 쾌락만을 위해 빚어진 완벽한 육체… 땀과 신음에 절어 아침까지 정신을 못 차렸습니다.'
        ]
      },
      {
        id: 'flex_ibiza_yacht', icon: '🎧', category: 'NIGHT',
        name: '이비자 300억 메가요트 올나잇 광란', price: 30000000000,
        desc: '지중해 한복판 메가요트 위에서 세계 최정상 DJ의 비트에 맞춰 토플리스 차림의 모델들과 샴페인에 젖어 밤새 광란의 섹스 파티를 벌입니다. (12% 찌라시)',
        oracleChance: 0.12,
        toasts: [
          '🎧 쿵쿵 울리는 베이스와 갑판을 적시는 샴페인, 토플리스 모델들과 뒤엉킨 이비자의 밤은 미쳐 날뛰었습니다!'
        ]
      },
      {
        id: 'flex_harem_villa', icon: '🏖️', category: 'NIGHT',
        name: '지중해 프라이빗 풀빌라 7일 유흥', price: 100000000000,
        desc: '외부 접근이 차단된 지중해 절벽 풀빌라에 톱스타·패션모델 전속 팀을 상주시키고, 일주일 내내 실오라기 하나 없이 선베드와 침실을 오가며 섹스 삼매경에 빠집니다.',
        toasts: [
          '🏖️ 지중해 햇살 아래 오일이 번들거리는 맨살과 밤마다 이어진 풀빌라 침실의 난장… 타락한 천국이 따로 없었습니다!'
        ]
      },
      {
        id: 'flex_vegas_suite', icon: '💋', category: 'NIGHT',
        name: '라스베이거스 플로어 통대관 3일 밤낮', price: 200000000000,
        desc: '시저스 팰리스 최고층 펜트하우스 플로어 전체를 전세 내어, 3일 밤낮 동안 현금과 샴페인, 매혹적인 쇼걸들과 함께 도덕을 잊은 광란의 섹스를 즐깁니다. (15% 찌라시)',
        oracleChance: 0.15,
        toasts: [
          '💋 사흘 밤낮 한숨도 안 자고 쇼걸들과 샴페인·섹스에 절어 살았습니다! 베가스 최고층은 당신의 하렘이었습니다.'
        ]
      },
      {
        id: 'flex_desert_tent', icon: '🏜️', category: 'NIGHT',
        name: '두바이 사막 오아시스 천막 연회', price: 1000000000000,
        desc: '별빛 아래 사막 한가운데 비단 천막 궁전을 세우고, 반투명 실크 차림의 벨리댄서들과 금잔을 기울이며 관능적인 밤샘 섹스 연회에 빠집니다.',
        toasts: [
          '🏜️ 붉은 비단 쿠션 위, 땀에 젖어 반짝이는 벨리댄서들의 맨살과 얽혀 사막의 가장 뜨거운 밤을 보냈습니다!'
        ]
      },
      {
        id: 'flex_private_island_org', icon: '🌴', category: 'NIGHT',
        name: '카리브해 무인도 누드 리조트 일주일 전세', price: 5000000000000,
        desc: '위성 촬영조차 막아놓은 카리브해 개인 섬 전체를 "의류 착용 금지" 구역으로 선포하고, 수십 명의 미녀 모델들과 일주일 내내 야성적인 섹스를 즐깁니다. (15% 찌라시)',
        oracleChance: 0.15,
        toasts: [
          '🌴 백사장부터 정글 폭포까지 실오라기 하나 없이 미녀 모델들과 뒤엉킨 일주일… 문명 세계로 돌아오기 싫었습니다!'
        ]
      },
      {
        id: 'flex_space_party', icon: '🛰️', category: 'NIGHT',
        name: '저궤도 무중력 성인 샴페인 파티', price: 50000000000000,
        desc: '지구가 내려다보이는 우주정거장에서 초청된 VVIP 미녀 모델들과 전원 알몸으로 둥둥 떠다니며 무중력 상태로 몸을 맞대고 얽히는 사상 초유의 아찔한 무중력 섹스 파티를 엽니다.',
        toasts: [
          '🛰️ 무중력 공간에 흩날리는 샴페인 방울과 공중에서 격정적으로 맞닿은 미녀 모델들의 맨살… 우주에서 가장 야릇한 밤이었습니다!'
        ]
      },
      {
        id: 'flex_clone_harem', icon: '🧬', category: 'NIGHT',
        name: '초호화 저택 바이오 모델 하렘 100인', price: 200000000000000,
        desc: '초거대 대저택을 오직 당신의 쾌락만을 위해 설계된 100명의 완벽한 바이오 모델들로 채워 넣고, 매일 밤 새로운 조합의 관능적인 섹스 연회를 엽니다.',
        toasts: [
          '🧬 100명의 매혹적인 바이오 모델이 매일 밤 다른 판타지를 선사하는 저택… 밤마다 이성의 한계가 무너집니다!'
        ]
      },
      {
        id: 'flex_concert', icon: '🎵', category: 'NIGHT',
        name: '전 인류 홀로그램 페스티벌 & VIP 애프터', price: 10000000000000000,
        desc: '태양계 전역의 밤하늘에 초거대 페스티벌을 쏘아 올리고, 암전된 VIP 백스테이지 초대형 침실에서 톱스타 아티스트들과 땀에 젖은 뜨거운 섹스 애프터를 즐깁니다.',
        toasts: [
          '🎵 열광의 무대가 끝나자마자 암전된 백스테이지 침실에서 톱스타 아티스트들과 거침없는 밤을 불태웠습니다!'
        ]
      },
      {
        id: 'flex_emperor', icon: '👑', category: 'NIGHT',
        name: '은하 황제 후궁·침소 대연회', price: 100000000000000000,
        desc: '1,000억 성계의 절세 미녀 사절단을 거느린 황제의 대관식 후, 거대한 비단 침소에서 수십 명의 후궁들과 밤새 섹스와 쾌락에 취하는 우주 최대의 방탕을 누립니다.',
        toasts: [
          '👑 비단 장막이 드리워진 황제의 거대한 침소, 은하 각지에서 온 후궁들의 황홀하고 농밀한 육체 시중 속에 밤이 깊어졌습니다!'
        ]
      },
      {
        id: 'flex_multiverse_palace', icon: '♾️', category: 'NIGHT',
        name: '다차원 쾌락 궁전 & 시공 초월 대연회', price: 5000000000000000000,
        desc: '모든 평행우주의 가장 매혹적인 미녀 존재들을 한 차원 궁전으로 소환해, 시간의 흐름마저 멈춘 채 영원토록 섹스와 쾌락에 잠기는 절대자의 향락을 누립니다.',
        toasts: [
          '♾️ 시공이 멈춘 쾌락의 궁전에서 다차원 미녀들과 끝없는 섹스와 황홀경에 빠졌습니다!'
        ]
      }
    ];

    const COLLECTION_ITEMS = [
      { id: 'flex_suit',            icon: '👔', category: 'COLLECTION', name: '비스포크 맞춤 정장 풀세트',       price: 30000000,            desc: '장인이 한 땀씩 재단한 최고급 캐시미어 수트를 드레스룸에 추가합니다.' },
      { id: 'flex_leather_bag',     icon: '👜', category: 'COLLECTION', name: '에르메스 히말라야 버킨백',        price: 80000000,            desc: '전 세계 VIP만 주문할 수 있는 희귀 알비노 악어가죽 백을 금고에 수집합니다.' },
      { id: 'flex_watch',           icon: '⌚', category: 'COLLECTION', name: '스위스 투르비용 한정판 시계',     price: 300000000,           desc: '전 세계 10점뿐인 하이엔드 오토매틱 시계를 금고에 수집합니다.' },
      { id: 'flex_gold_bar',        icon: '🪙', category: 'COLLECTION', name: '순금 10kg 스위스 골드바 세트',    price: 500000000,           desc: '999.9% 순도 10kg 스위스 정품 골드바를 개인 지하 금고에 적재합니다.' },
      { id: 'flex_whisky',          icon: '🥃', category: 'COLLECTION', name: '50년산 싱글몰트 위스키',          price: 800000000,           desc: '경매장에서만 구할 수 있는 희귀 빈티지 위스키를 셀러에 소장합니다.' },
      { id: 'flex_wine',            icon: '🍷', category: 'COLLECTION', name: '로마네 꽁띠 빈티지 세트',         price: 1500000000,          desc: '전설적인 그랑 크뤼 와인 한 세트를 지하 셀러에 들입니다.' },
      { id: 'flex_vintage_car',     icon: '🚘', category: 'COLLECTION', name: '클래식 페라리 250 GTO',           price: 4000000000,          desc: '경매 사상 최고가 반열에 오른 1960년대 클래식 명차를 소장합니다.' },
      { id: 'flex_diamond',         icon: '💎', category: 'COLLECTION', name: '100캐럿 블루 다이아몬드',         price: 8000000000,          desc: '왕실 경매에 나온 최상급 팬시 비비드 블루 다이아를 낙찰받습니다.' },
      { id: 'flex_hypercar',        icon: '🏎️', category: 'COLLECTION', name: '한정판 하이퍼카 컬렉션',         price: 15000000000,         desc: '주문 제작 풀카본 하이퍼카를 지하 차고에 1대 추가합니다.' },
      { id: 'flex_art',             icon: '🎨', category: 'COLLECTION', name: '거장의 명화 진품 소장',           price: 50000000000,         desc: '피카소·반 고흐급 현대/고전 명화 진품을 개인 갤러리에 걸어둡니다.' },
      { id: 'flex_private_jet_col', icon: '✈️', category: 'COLLECTION', name: '걸프스트림 G800 커스텀 전용기',   price: 120000000000,        desc: '금장 인테리어와 스위트룸이 갖춰진 초장거리 전용기를 격납고에 들입니다.' },
      { id: 'flex_yacht',           icon: '🛥️', category: 'COLLECTION', name: '초호화 메가요트 건조',            price: 200000000000,        desc: '헬기장과 풀장이 딸린 120m급 메가요트를 개인 선착장에 정박시킵니다.' },
      { id: 'flex_charity',         icon: '🕊️', category: 'COLLECTION', name: '글로벌 장학·자선 재단 출연',      price: 500000000000,        desc: '전 세계 난치병 연구와 미래 인재 양성에 거액을 쾌척해 명예를 쌓습니다.' },
      { id: 'flex_castle',          icon: '🏰', category: 'COLLECTION', name: '유럽 고성 & 와이너리 인수',       price: 1000000000000,       desc: '프랑스 보르도 지역의 중세 고성과 포도밭 전체를 영구 소유합니다.' },
      { id: 'flex_relic',           icon: '🦕', category: 'COLLECTION', name: '티라노사우루스 완벽 화석',        price: 3000000000000,       desc: '99% 보존된 대형 공룡 골격 화석을 자택 로비에 전시합니다.' },
      { id: 'flex_moon_rock',       icon: '🌑', category: 'COLLECTION', name: '아폴로 월석·화성 운석 풀컬렉션',  price: 5000000000000,       desc: '초희귀 외계 천체 표본과 월석들을 자택 박물관에 영구 전시합니다.' },
      { id: 'flex_club',            icon: '⚽', category: 'COLLECTION', name: '유럽 빅리그 명문 구단 인수',      price: 10000000000000,      desc: '프리미어리그 전통 강호 구단의 단독 구단주가 됩니다.' },
      { id: 'flex_museum',          icon: '🏛️', category: 'COLLECTION', name: '개인 르네상스 미술관·왕실 보석관', price: 50000000000000,      desc: '유럽 왕실 보석과 르네상스 걸작을 모은 전용 미술관을 건립합니다.' },
      { id: 'flex_archipelago',     icon: '🏝️', category: 'COLLECTION', name: '남태평양 군도 통째로 매입',       price: 200000000000000,     desc: '에메랄드빛 산호섬 12개로 이루어진 독립 군도를 소유합니다.' },
      { id: 'flex_cruiser',         icon: '🚀', category: 'COLLECTION', name: '성간 호화 유람선 진수',           price: 1000000000000000,    desc: '은하계 투어용 초호화 유람선 함대를 보유합니다.' },
      { id: 'flex_star_system',     icon: '🌟', category: 'COLLECTION', name: '다이슨 링 기념 순금 성좌 조형물', price: 5000000000000000,    desc: '항성 궤도에 띄우는 행성 크기 순금 예술 조형물을 소유합니다.' }
    ];

    const REPEATABLE_FLEX_ITEMS = [...NIGHTLIFE_ITEMS, ...COLLECTION_ITEMS];

    const SPECIAL_REPEATABLE_ITEMS = [
      { id: 'flex_rejuvenate', icon: '🧬', name: '신체나이 -30년 텔로미어 회춘 시술', price: 50000000000, ageDelta: -30, desc: '고유 버프는 없지만 구매할 때마다 신체나이가 30년씩 역전됩니다! (무제한 복수 구매)', toast: '🧬 세포가 역행하며 신체나이가 -30년 젊어졌습니다!' }
    ];

    const COSMIC_PROJECTS = [
      { stage: 1,  kind: 'CONQUEST', icon: '🌕', name: '달 식민화 & 헬륨-3 기지',       titleRank: '🌕 달 개척 총독',             cost: 10000000000000,                      monthlyIncome: 150000000000,                    perk: '우주·AI·에너지 탄력 +0.15% & 채굴 탐사 해금', desc: '영구 월면 자치 돔과 차세대 핵융합 연료 헬륨-3 채굴 기지를 건설합니다.' },
      { stage: 2,  kind: 'TECH',     icon: '🌱', name: '행성 테라포밍 기초 기술',        titleRank: '🌱 행성 공학 선구자',         cost: 50000000000000,                      monthlyIncome: 750000000000,                    perk: '우주·AI·에너지 탄력 +0.30%',                   desc: '인공 자기장 차폐막·대기 조성·미생물 토양 개량 등 행성 개조 기술을 완성합니다.' },
      { stage: 3,  kind: 'TECH',     icon: '🧬', name: '맨시드(Manseed) 인공 자궁 기술', titleRank: '🧬 생명의 창조주',            cost: 120000000000000,                     monthlyIncome: 1800000000000,                   perk: '우주·AI·에너지 탄력 +0.45%',                   desc: '현생 인류 배아를 자동 배양·출산하는 맨시드 인공 자궁 기술로 우주 이주 인구를 대량 육성합니다.' },
      { stage: 4,  kind: 'CONQUEST', icon: '🔴', name: '화성 식민화 & 테라포밍 완공',    titleRank: '🔴 화성 연방 의장',           cost: 300000000000000,                     monthlyIncome: 4500000000000,                   perk: '부동산·농지 월세 +25% 영구 증가',              desc: '테라포밍과 맨시드 배양 플랜트를 결합해 수억 인구의 자급자족 화성 문명을 건설합니다.' },
      { stage: 5,  kind: 'TECH',     icon: '⚡', name: '초광속 워프 항법 엔진',          titleRank: '⚡ 성간 항법 개척자',         cost: 1500000000000000,                    monthlyIncome: 22500000000000,                  perk: '채굴 탐사 보상 1.5배 강화',                    desc: '시공간 왜곡(Alcubierre) 드라이브를 상용화하여 아광속의 한계를 돌파합니다.' },
      { stage: 6,  kind: 'CONQUEST', icon: '🌟', name: '알파 센타우리 진입',             titleRank: '🌟 프록시마 성계 총독',       cost: 5000000000000000,                    monthlyIncome: 75000000000000,                  perk: '우주·AI·에너지 탄력 +0.90%',                   desc: '워프 함대와 맨시드 이주선을 파견해 태양계 외 첫 항성계 식민지를 수립합니다.' },
      { stage: 7,  kind: 'TECH',     icon: '🛰️', name: '은하 게이트웨이 네트워크',       titleRank: '🛰️ 은하 관문 설계자',         cost: 30000000000000000,                   monthlyIncome: 450000000000000,                 perk: '매달 🔮 예지권 +1 자동 충전',                  desc: '성간 웜홀 중계소를 구축해 우리 은하 전역의 실시간 물류·자본망을 연결합니다.' },
      { stage: 8,  kind: 'CONQUEST', icon: '🌌', name: '우리 은하 점령',                 titleRank: '🌌 은하계 패권자',            cost: 100000000000000000,                  monthlyIncome: 1500000000000000,                perk: '우주·AI·에너지 탄력 +1.20%',                   desc: '은하수 2,000억 항성계와 제국 수도 행성군을 완전 통일합니다.' },
      { stage: 9,  kind: 'CONQUEST', icon: '🌀', name: '은하군 점령 (로컬 그룹 통합)',    titleRank: '🌀 국부은하군 지배자',         cost: 5000000000000000000,                 monthlyIncome: 75000000000000000,               perk: '채굴 탐사 보상 2배 강화',                      desc: '안드로메다 은하를 포함한 국부은하군 전체를 단일 제국으로 병합합니다.' },
      { stage: 10, kind: 'CONQUEST', icon: '💠', name: '은하단 점령 (처녀자리 클러스터)',  titleRank: '💠 은하단 최고 집정관',        cost: 1000000000000000000000,              monthlyIncome: 15000000000000000000,            perk: '우주·AI·에너지 탄력 +1.50%',                   desc: '수천 개 은하와 암흑물질 필라멘트 자원을 독점 통치합니다.' },
      { stage: 11, kind: 'CONQUEST', icon: '⚡', name: '초은하단 점령 (라니아케아)',      titleRank: '⚡ 초은하단 대제',            cost: 100000000000000000000000,            monthlyIncome: 1500000000000000000000,          perk: '우주·AI·에너지 탄력 +1.65%',                   desc: '10만 개 이상의 은하가 모인 라니아케아 초은하단 에너지 그리드를 완성합니다.' },
      { stage: 12, kind: 'CONQUEST', icon: '🪐', name: '우리 우주 점령 (카르다쇼프 IV)',   titleRank: '🪐 전 우주 황제',             cost: 100000000000000000000000000,         monthlyIncome: 1500000000000000000000000,       perk: '매달 보유 현금 +0.5% 황실 이자 지급',          desc: '관측 가능한 우주의 모든 항성 에너지와 시공간을 제국 영토로 편입합니다.' },
      { stage: 13, kind: 'TECH',     icon: '🌀', name: '차원 도약 엔진 (Jump Drive)',     titleRank: '🌀 차원 항해사',              cost: 5000000000000000000000000000,        monthlyIncome: 75000000000000000000000000,      perk: '우주·AI·에너지 탄력 +1.95%',                   desc: '우주의 막(Brane)을 찢고 평행우주와 고차원으로 직접 도약하는 초월 엔진을 개발합니다.' },
      { stage: 14, kind: 'CONQUEST', icon: '♾️', name: '멀티버스 진입',                 titleRank: '♾️ 다중우주 여행자',          cost: 100000000000000000000000000000,      monthlyIncome: 1500000000000000000000000000,    perk: '우주·AI·에너지 탄력 +2.10%',                   desc: '차원 도약 엔진으로 무한한 평행우주 간 무역·개척 항로를 개통합니다.' },
      { stage: 15, kind: 'CONQUEST', icon: '🔮', name: '차원 점령 (고차원 위상 지배)',    titleRank: '🔮 고차원 군주',              cost: 10000000000000000000000000000000000, monthlyIncome: 150000000000000000000000000000000, perk: '우주·AI·에너지 탄력 +2.25%',                   desc: '5차원~11차원 시공간 법칙과 물리 상수를 직접 설계·통제합니다.' },
      { stage: 16, kind: 'CONQUEST', icon: '👑', name: '다차원 점령 (궁극의 절대자)',     titleRank: '👑 전지전능 다차원 절대자',    cost: 1e40,                                monthlyIncome: 1.5e38,                          perk: '우주·AI·에너지 탄력 +2.40% 완성',              desc: '모든 우주·모든 차원·모든 타임라인의 생명과 문명을 통일한 절대자에 등극합니다!' }
    ];

    function getCurrentCosmicRank() {
      const st = Math.max(0, Math.min(COSMIC_PROJECTS.length, state.cosmicStage || 0));
      if (st === 0) return '💼 개인 투자자';
      return COSMIC_PROJECTS[st - 1].titleRank;
    }

    function calcCosmicMonthlyIncome() {
      const st = Math.max(0, Math.min(COSMIC_PROJECTS.length, state.cosmicStage || 0));
      let sum = 0;
      for (let i = 0; i < st; i++) sum += (COSMIC_PROJECTS[i].monthlyIncome || 0);
      return Math.min(1e250, sum);
    }

    const GATE_PROJECTS = [
      { stage: 1,  kind: 'AWAKEN',   icon: '🪨', name: '마력 적성 검사 & E급 각성 등록',         titleRank: '🪨 E급 각성자',             cost: 100000000,                           monthlyIncome: 2000000,                           perk: '바이오·메타·방산 탄력 +0.12% & 보스 토벌 해금', desc: '헌터 협회에서 마력 반응을 측정받고 각성자 라이선스를 발급받습니다.' },
      { stage: 2,  kind: 'CONQUEST', icon: '🗡️', name: '저급 게이트(D급) 단독 토벌',             titleRank: '🗡️ D급 정예 헌터',          cost: 1000000000,                          monthlyIncome: 20000000,                          perk: '바이오·메타·방산 탄력 +0.24%',                   desc: '수도권 외곽 D급 던전의 보스 몬스터를 단독으로 토벌하고 마정석을 수확합니다.' },
      { stage: 3,  kind: 'AWAKEN',   icon: '🧪', name: '마정석 정제소 & 포션 공방 인수',         titleRank: '🧪 C급 마정석 거상',        cost: 10000000000,                         monthlyIncome: 200000000,                         perk: '복권·주사위·보스 토벌 보상 +25%',                desc: '고순도 마력석 정제 라인과 연금술 포션 공장을 매입해 자금줄을 장악합니다.' },
      { stage: 4,  kind: 'CONQUEST', icon: '🔥', name: 'B급 레드 게이트(결계형) 생환 정복',      titleRank: '🔥 B급 레드게이트 학살자',  cost: 100000000000,                        monthlyIncome: 2000000000,                        perk: '바이오·메타·방산 탄력 +0.48%',                   desc: '외부와 단절된 혹한의 B급 레드 게이트를 돌파하고 지배자를 쓰러뜨립니다.' },
      { stage: 5,  kind: 'CONQUEST', icon: '🏰', name: 'A급 대형 길드 창설 & 협회 장악',        titleRank: '🏰 A급 길드 마스터',        cost: 1000000000000,                       monthlyIncome: 20000000000,                       perk: '바이오·메타·방산 탄력 +0.60%',                   desc: '전속 공대 수백 명을 거느린 초거대 길드를 세워 국내 게이트 공략권을 독점합니다.' },
      { stage: 6,  kind: 'AWAKEN',   icon: '⚡', name: '이중 각성 — 마나 심장 & 고유 스킬 개화', titleRank: '⚡ 이중 각성 S급',          cost: 10000000000000,                      monthlyIncome: 200000000000,                      perk: '매달 🔮 예지권 +1 자동 충전',                    desc: '한계를 돌파하는 이중 각성으로 측정 불가 판정의 S급 마나 심장을 얻습니다.' },
      { stage: 7,  kind: 'CONQUEST', icon: '🐉', name: 'S급 재해형 던전 브레이크 단독 진압',    titleRank: '🐉 국가권력급 헌터',        cost: 100000000000000,                     monthlyIncome: 2000000000000,                     perk: '보스 토벌 드랍 보상 1.5배',                      desc: '도시 하나를 삼킬 뻔한 S급 재해 게이트와 고대 드래곤을 단신으로 소탕합니다.' },
      { stage: 8,  kind: 'AWAKEN',   icon: '💎', name: '초전도 에테르 리액터 & 마도 병기 상용화', titleRank: '💎 에테르 마도황제',        cost: 1000000000000000,                    monthlyIncome: 20000000000000,                    perk: '바이오·메타·방산 탄력 +0.96%',                   desc: '던전 부산물인 에테르를 무한 에너지로 변환하는 마도공학 문명을 완성합니다.' },
      { stage: 9,  kind: 'CONQUEST', icon: '⚔️', name: 'SS급 심연의 마탑 & 차원 틈새 정복',     titleRank: '⚔️ SS급 심연 정복자',       cost: 10000000000000000,                   monthlyIncome: 200000000000000,                   perk: '바이오·메타·방산 탄력 +1.08%',                   desc: '시공간이 뒤틀린 SS급 심연의 탑 100층을 제패하고 차원 틈새를 지배합니다.' },
      { stage: 10, kind: 'CONQUEST', icon: '🌌', name: 'SSS급 세계수 던전 & 태초 유물 회수',    titleRank: '🌌 SSS급 패왕',             cost: 1000000000000000000,                 monthlyIncome: 20000000000000000,                 perk: '롱/숏 강제청산 한도 -92% 완화',                  desc: '전설 속 SSS급 세계수 던전을 완주해 신화급 아티팩트를 손에 넣습니다.' },
      { stage: 11, kind: 'CONQUEST', icon: '🛡️', name: '인류 통합 게이트 사령부 총사령관 취임',  titleRank: '🛡️ 인류 최강 총사령관',     cost: 100000000000000000000,               monthlyIncome: 2000000000000000000,               perk: '바이오·메타·방산 탄력 +1.32%',                   desc: '전 세계 헌터 협회와 국가권력급 헌터들을 단일 지휘체계로 통합합니다.' },
      { stage: 12, kind: 'AWAKEN',   icon: '🕯️', name: '성좌(Constellation) 강림 계약 & 신격화', titleRank: '🕯️ 현현한 성좌',            cost: 10000000000000000000000,             monthlyIncome: 200000000000000000000,             perk: '보스 토벌 드랍 보상 2배',                        desc: '고위 성좌들의 후원을 넘어 스스로 밤하늘의 신격 성좌로 승격합니다.' },
      { stage: 13, kind: 'CONQUEST', icon: '🕳️', name: '차원 군주(Monarch)의 왕좌 탈환',        titleRank: '🕳️ 그림자 차원 군주',       cost: 1000000000000000000000000,           monthlyIncome: 20000000000000000000000,           perk: '바이오·메타·방산 탄력 +1.56%',                   desc: '파멸의 군주들을 쓰러뜨리고 수백만 그림자·차원 군단을 거느린 군주가 됩니다.' },
      { stage: 14, kind: 'CONQUEST', icon: '☄️', name: '아우터 게이트(외우주 균열) 역침공',      titleRank: '☄️ 아우터 신살자',          cost: 100000000000000000000000000,         monthlyIncome: 2000000000000000000000000,         perk: '바이오·메타·방산 탄력 +1.68%',                   desc: '방어를 넘어 외우주의 혼돈 신들이 도사리는 아우터 게이트를 역으로 정복합니다.' },
      { stage: 15, kind: 'AWAKEN',   icon: '📜', name: '아카식 레코드(차원 법칙 서고) 완전 해독', titleRank: '📜 차원 법칙의 주인',       cost: 10000000000000000000000000000,       monthlyIncome: 200000000000000000000000000,       perk: '바이오·메타·방산 탄력 +1.80%',                   desc: '모든 게이트와 마력 시스템의 근원인 아카식 레코드의 관리자 권한을 획득합니다.' },
      { stage: 16, kind: 'CONQUEST', icon: '♾️', name: '태초의 성좌 & 모든 게이트의 창조주',    titleRank: '♾️ 태초의 성좌·절대 군주',  cost: 1e36,                                monthlyIncome: 2e34,                              perk: '바이오·메타·방산 탄력 +1.92% 완성',              desc: '모든 차원의 게이트와 성좌 체계를 초월하여 만물을 창조하고 다스립니다!' }
    ];

    function getCurrentGateRank() {
      const st = Math.max(0, Math.min(GATE_PROJECTS.length, state.gateStage || 0));
      if (st === 0) return '🧍 미각성 일반인';
      return GATE_PROJECTS[st - 1].titleRank;
    }

    function calcGateMonthlyIncome() {
      const st = Math.max(0, Math.min(GATE_PROJECTS.length, state.gateStage || 0));
      let sum = 0;
      for (let i = 0; i < st; i++) sum += (GATE_PROJECTS[i].monthlyIncome || 0);
      return Math.min(1e250, sum);
    }

    const GACHA_MEDALS = [
      { id: 'medal_dice',   icon: '🎲', name: '황금 주사위 성배' },
      { id: 'medal_bolt',   icon: '⚡', name: '제우스의 번개 칩' },
      { id: 'medal_key',    icon: '🔑', name: '사토시의 비밀 키' },
      { id: 'medal_crown',  icon: '👑', name: '안드로메다 왕관' },
      { id: 'medal_glass',  icon: '⏳', name: '시간의 모래시계' },
      { id: 'medal_seal',   icon: '💠', name: '멀티버스 옥새' }
    ];

    const GACHA_TIERS = [
      { id: 'tier_dia',     icon: '💎', name: '다이아몬드 캡슐', cost: 10000000000,         oracleMin: 2,  oracleMax: 5,  pumpMin: 0.20, pumpMax: 0.50, desc: '입문자용 고액 럭키박스 (예지권·현금 잭팟·주가 펌핑·전설 훈장)' },
      { id: 'tier_quantum', icon: '🌌', name: '퀀텀 캡슐',       cost: 10000000000000,      oracleMin: 5,  oracleMax: 12, pumpMin: 0.35, pumpMax: 0.90, desc: '조 단위 하이롤러 캡슐 (대량 예지권·초대형 잭팟 확률 UP)' },
      { id: 'tier_trans',   icon: '👑', name: '초월자 캡슐',     cost: 10000000000000000,   oracleMin: 12, oracleMax: 30, pumpMin: 0.60, pumpMax: 2.50, desc: '경 단위 초월자 전용 캡슐 (최고급 보상 및 훈장 확률 대폭 상승)' }
    ];

    function hasShopItem(id) {
      return state.ownedShopItems && state.ownedShopItems.includes(id);
    }

    function calcLoanLimit() {
      const gross = state.cash + calcStockValue() + calcPositionsEquity() + calcRealEstateValue();
      return Math.max(50000000, Math.floor(gross * 0.6));
    }

    function getSectorDivYield(sector) {
      if (sector === 'CRYPTO_ASSET' || sector === 'FX_ASSET' || sector === 'RAW_MAT' || sector === 'AGRI_ASSET') return 0;
      if (['FIN', 'INFRA', 'CONSUMER', 'RETAIL'].includes(sector)) return 0.015;
      if (['IT', 'AUTO', 'ENERGY', 'STEEL', 'CHEM', 'BIO', 'MEDIA', 'AI'].includes(sector)) return 0.008;
      return 0.004;
    }

    function calcEstimatedWeeklyDividend() {
      let total = 0;
      for (const [id, h] of Object.entries(state.holdings)) {
        if (!h || h.qty <= 0) continue;
        const s = getStock(id);
        if (!s) continue;
        const y = getSectorDivYield(s.sector);
        if (y <= 0) continue;
        const ownerMult = isMajorityOwner(s, h.qty) ? 2 : 1;
        total += s.price * h.qty * y * ownerMult;
      }
      if (hasShopItem('shop_moon')) total *= 1.5;
      return Math.round(total);
    }

    function calcEstimatedDailyRent() {
      let rent = 0;
      for (const l of state.realEstate) {
        rent += calcLandMonthlyIncome(l);
      }
      if (rent > 0) {
        if (hasShopItem('shop_island')) rent = Math.round(rent * 1.25);
        if (hasShopItem('shop_planet')) rent = Math.round(rent * 2.0);
        if ((state.cosmicStage || 0) >= 4) rent = Math.round(rent * 1.25);
      }
      return rent;
    }

    function calcCollectionsValue() {
      const counts = state.flexStats && state.flexStats.counts;
      if (!counts) return 0;
      let total = 0;
      for (const item of COLLECTION_ITEMS) {
        const cnt = Math.max(0, Math.floor(Number(counts[item.id]) || 0));
        if (cnt > 0) total += Math.round(item.price * 0.70) * cnt;
      }
      return total;
    }

    function calcNetWorth() {
      return state.cash + calcStockValue() + calcPositionsEquity() + calcRealEstateValue() + calcCollectionsValue() - state.loan;
    }

    function showToast(msg, type = 'info') {
      const container = document.getElementById('toast-container');
      const el = document.createElement('div');
      const colors = {
        info: 'bg-slate-800 border-slate-600 text-gray-100',
        buy: 'bg-red-950/90 border-red-500/60 text-red-100',
        sell: 'bg-blue-950/90 border-blue-500/60 text-blue-100',
        warn: 'bg-amber-950/90 border-amber-500/60 text-amber-100'
      };
      el.className = `pointer-events-auto px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-medium shadow-xl transition-all duration-300 ${colors[type] || colors.info}`;
      el.textContent = msg;
      container.appendChild(el);
      setTimeout(() => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(6px)';
        setTimeout(() => el.remove(), 300);
      }, 2600);
    }

