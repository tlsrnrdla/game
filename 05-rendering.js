    // ==========================================
    // 7. Rendering & Style Sync Functions
    // ==========================================
    const SPECIAL_SECTOR_STYLE = {
      METAPHYSICS:    'bg-violet-950/60 border border-violet-500/40 text-violet-300 hover:text-white',
      DATING_2D:      'bg-pink-950/60 border border-pink-500/40 text-pink-300 hover:text-white',
      INTERSTELLAR:   'bg-cyan-950/60 border border-cyan-500/40 text-cyan-300 hover:text-white',
      SUBSPACE_TRADE: 'bg-fuchsia-950/60 border border-fuchsia-500/40 text-fuchsia-300 hover:text-white'
    };

    function syncMarketFilterStyles() {
      document.querySelectorAll('.market-btn').forEach(b => {
        const m = b.dataset.market;
        const active = m === state.marketFilter;
        const inactiveColor = m === 'FAV'
          ? 'text-yellow-300/90 hover:text-yellow-200'
          : m === 'FX'
            ? 'text-amber-300/80 hover:text-amber-200'
            : m === 'COMMODITY'
              ? 'text-emerald-300/80 hover:text-emerald-200'
              : m === 'AGRI'
                ? 'text-lime-300/80 hover:text-lime-200'
                : m === 'CRYPTO'
                ? 'text-orange-300/90 hover:text-orange-200'
                : 'text-gray-400 hover:text-white';
        b.className = active
          ? 'market-btn px-2 py-0.5 rounded bg-indigo-600 text-white transition'
          : `market-btn px-2 py-0.5 rounded ${inactiveColor} transition`;
      });
    }

    function syncSectorFilterStyles() {
      document.querySelectorAll('.sector-btn').forEach(b => {
        const sec = b.dataset.sector;
        const active = sec === (state.sectorFilter || 'ALL');
        if (active) {
          b.className = 'sector-btn px-2 py-0.5 rounded text-[11px] font-medium bg-slate-700 text-white border border-indigo-400/50';
        } else if (SPECIAL_SECTOR_STYLE[sec]) {
          b.className = `sector-btn px-2 py-0.5 rounded text-[11px] font-medium ${SPECIAL_SECTOR_STYLE[sec]}`;
        } else {
          b.className = 'sector-btn px-2 py-0.5 rounded text-[11px] font-medium bg-card text-gray-400 hover:text-white';
        }
      });
    }

    function syncRightTabStyles() {
      document.querySelectorAll('.right-tab-btn').forEach(b => {
        const rt = b.dataset.righttab;
        const isRow2 = ['realestate', 'bank', 'shop', 'gamble'].includes(rt);
        const rowBorder = isRow2 ? ' border-t border-t-slate-700/50' : '';
        const inactiveColor = rt === 'gamble' ? 'text-amber-300/90 hover:text-amber-200'
          : rt === 'realestate' ? 'text-emerald-300/90 hover:text-emerald-200'
          : rt === 'notes' ? 'text-purple-300/90 hover:text-purple-200'
          : rt === 'bank' ? 'text-sky-300/90 hover:text-sky-200'
          : rt === 'shop' ? 'text-fuchsia-300/90 hover:text-fuchsia-200'
          : 'text-gray-400 hover:text-white';
        b.className = rt === state.rightTab
          ? `right-tab-btn py-2 text-white border-b-2 border-b-indigo-500 bg-panel${rowBorder}`
          : `right-tab-btn py-2 ${inactiveColor} border-b-2 border-b-transparent${rowBorder}`;
      });
      ['portfolio', 'news', 'notes', 'orders', 'realestate', 'bank', 'shop', 'gamble'].forEach(t => {
        const el = document.getElementById('panel-' + t);
        if (el) el.classList.toggle('hidden', state.rightTab !== t);
      });
    }

    function renderAll() {
      renderHeader();
      renderSectorCycleBar();
      renderStockList();
      renderStockDetail();
      renderOrderPanel();
      renderRightPanel();
      if (typeof scheduleAutoSave === 'function') scheduleAutoSave();
    }

    function renderHeader() {
      document.getElementById('date-display').textContent = `${state.day}개월차 · ${formatDate(state.date)} · ${state.flexStats?.bioAge ?? 30}세`;
      const rankEl = document.getElementById('header-rank-badge');
      if (rankEl) {
        const cSt = Math.max(0, Math.min(COSMIC_PROJECTS.length, state.cosmicStage || 0));
        const gSt = Math.max(0, Math.min(GATE_PROJECTS.length, state.gateStage || 0));
        if (cSt === 0 && gSt === 0) {
          rankEl.innerHTML = '<span class="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300">💼 개인 투자자</span>';
        } else {
          const parts = [];
          if (cSt > 0) parts.push(`<span class="text-[11px] font-bold px-2 py-0.5 rounded-full bg-sky-500/20 border border-sky-400/40 text-sky-200">${getCurrentCosmicRank()}</span>`);
          if (gSt > 0) parts.push(`<span class="text-[11px] font-bold px-2 py-0.5 rounded-full bg-rose-500/20 border border-rose-400/40 text-rose-200">${getCurrentGateRank()}</span>`);
          rankEl.innerHTML = parts.join('');
        }
      }
      document.getElementById('macro-rate').textContent = `${state.macro.rate.toFixed(2)}%`;
      document.getElementById('macro-fx').textContent = `${state.macro.fx.toLocaleString('ko-KR')}원`;

      const nw = calcNetWorth();
      const prevNw = Number.isFinite(state.prevNetWorth) ? state.prevNetWorth : nw;
      const diffNw = nw - prevNw;
      const denom = Math.max(INITIAL_CASH, Math.abs(prevNw));
      const retPct = denom > 0 ? (diffNw / denom) * 100 : 0;
      document.getElementById('header-oracle-count').textContent = `🔮 ${state.oracleTokens}개`;
      const hCashEl = document.getElementById('header-cash');
      if (hCashEl) hCashEl.textContent = formatKRW(state.cash);
      document.getElementById('header-networth').textContent = formatKRW(nw);

      const retEl = document.getElementById('header-return');
      retEl.textContent = `${retPct >= 0 ? '+' : ''}${retPct.toFixed(2)}%`;
      retEl.className = `text-xs font-semibold tabular-nums ${retPct > 0 ? 'text-red-400' : retPct < 0 ? 'text-blue-400' : 'text-gray-400'}`;

      const latestNews = state.news[0];
      if (latestNews) {
        document.getElementById('breaking-news-text').textContent = `[${latestNews.tag}] ${latestNews.title} — ${latestNews.desc}`;
      }
    }

    function renderSectorCycleBar() {
      const bar = document.getElementById('sector-cycle-bar');
      const labels = { 1: '🔥호황', 0: '➖보통', '-1': '❄️침체' };
      const colors = { 1: 'text-red-400', 0: 'text-gray-400', '-1': 'text-blue-400' };
      bar.innerHTML = Object.entries(state.sectors)
        .filter(([k]) => k !== 'FX_ASSET' && k !== 'RAW_MAT' && k !== 'CRYPTO_ASSET')
        .map(([, v]) => {
          const shortName = v.name.split('·')[0];
          const sc = v.cycleScore || 0;
          const arrow = sc >= 0.15 ? '↗' : (sc <= -0.15 ? '↘' : '');
          return `<span class="shrink-0">${shortName} <strong class="${colors[v.cycle]}">${labels[v.cycle]}${arrow}</strong></span>`;
        }).join('');
    }

    function renderStockList() {
      const listEl = document.getElementById('stock-list');
      const q = state.searchQuery.trim().toLowerCase();

      const filtered = state.stocks.filter(s => {
        if (state.marketFilter === 'FAV') {
          if (!state.favorites.includes(s.id)) return false;
        } else if (state.marketFilter !== 'ALL' && s.market !== state.marketFilter) {
          return false;
        }
        if (state.sectorFilter !== 'ALL' && s.sector !== state.sectorFilter) return false;
        if (q && !s.name.toLowerCase().includes(q) && !s.ticker.toLowerCase().includes(q)) return false;
        return true;
      });

      const favBadge = document.getElementById('fav-count-badge');
      if (favBadge) favBadge.textContent = state.favorites.length;
      document.getElementById('stock-count-label').textContent = `${filtered.length}종목`;

      if (filtered.length === 0) {
        listEl.innerHTML = `<p class="text-xs text-gray-500 text-center py-8">검색 조건에 맞는 종목이 없습니다.</p>`;
        return;
      }

      listEl.innerHTML = filtered.map(s => {
        const diff = s.price - s.prevPrice;
        const pct = s.prevPrice > 0 ? (diff / s.prevPrice) * 100 : 0;
        const isUp = diff > 0;
        const isDown = diff < 0;
        const colorClass = isUp ? 'text-red-400' : isDown ? 'text-blue-400' : 'text-gray-400';
        const selectedClass = s.id === state.selectedStockId ? 'bg-indigo-500/15 border-l-2 border-l-indigo-500' : 'hover:bg-card/60';
        const flashClass = s.flash === 'up' ? 'flash-up' : s.flash === 'down' ? 'flash-down' : '';
        const heldQty = state.holdings[s.id]?.qty || 0;
        const isFav = state.favorites.includes(s.id);

        return `
          <button data-stock-id="${s.id}" class="stock-item-btn w-full text-left px-3 py-2.5 flex items-center justify-between transition ${selectedClass} ${flashClass}">
            <div class="min-w-0 pr-2">
              <div class="flex items-center gap-1.5">
                <span data-fav-id="${s.id}" class="toggle-fav-btn text-xs cursor-pointer ${isFav ? 'text-yellow-400' : 'text-gray-600 hover:text-yellow-300'}" title="관심종목">${isFav ? '★' : '☆'}</span>
                <span class="text-xs sm:text-sm font-semibold text-white truncate">${escapeHtml(s.name)}</span>
                ${s.delistWarning ? `<span class="px-1 py-0.2 rounded bg-red-500/25 border border-red-500/50 text-red-300 text-[9px] font-bold shrink-0">⚠️상폐예고</span>` : (s.isIpo && (state.day - (s.ipoDay || 0) <= 6) ? `<span class="px-1 py-0.2 rounded bg-emerald-500/20 text-emerald-300 text-[9px] font-bold shrink-0">🆕IPO</span>` : '')}
                ${heldQty > 0 ? `<span class="px-1.5 py-0.2 rounded bg-indigo-500/20 text-indigo-300 text-[10px] font-medium">${heldQty}주</span>` : ''}
              </div>
              <div class="text-[11px] text-gray-400 flex items-center gap-1.5 mt-0.5">
                <span>${MARKET_LABELS[s.market] || s.market}</span>
                <span>·</span>
                <span>${state.sectors[s.sector].name.split('·')[0]}</span>
              </div>
            </div>
            <div class="text-right shrink-0">
              <div class="text-xs sm:text-sm font-bold tabular-nums text-white">${formatKRW(s.price)}</div>
              <div class="text-[11px] font-semibold tabular-nums ${colorClass}">${pct >= 0 ? '+' : ''}${pct.toFixed(2)}%</div>
            </div>
          </button>
        `;
      }).join('');

      state.stocks.forEach(s => { s.flash = null; });
    }

    function renderStockDetail() {
      const s = getStock(state.selectedStockId);
      if (!s) return;

      document.getElementById('detail-market-badge').textContent = MARKET_LABELS[s.market] || s.market;
      document.getElementById('detail-sector-badge').textContent = state.sectors[s.sector].name;

      const cycle = state.sectors[s.sector].cycle;
      const cycleBadge = document.getElementById('detail-cycle-badge');
      cycleBadge.textContent = cycle === 1 ? '업황 호황' : cycle === -1 ? '업황 침체' : '업황 보통';
      cycleBadge.className = `px-1.5 py-0.5 rounded text-[10px] font-medium ${
        cycle === 1 ? 'bg-red-500/20 text-red-300' : cycle === -1 ? 'bg-blue-500/20 text-blue-300' : 'bg-slate-700 text-gray-300'
      }`;

      const ownerBadge = document.getElementById('detail-owner-badge');
      const heldQty = state.holdings[s.id]?.qty || 0;
      if (isMajorityOwner(s, heldQty)) {
        ownerBadge.textContent = `👑 최대주주 (${getStakePct(s, heldQty).toFixed(1)}%)`;
        ownerBadge.classList.remove('hidden');
      } else {
        ownerBadge.classList.add('hidden');
      }
      const ownerPanel = document.getElementById('owner-mgmt-panel');
      if (ownerPanel) {
        if (isMajorityOwner(s, heldQty) && s.totalShares > 0) {
          ownerPanel.classList.remove('hidden');
          const synPct = Math.round((s.synergyBonus || 0) * 100);
          const mergedTxt = (s.mergedCount || 0) > 0 ? ` · M&A ${s.mergedCount}건` : '';
          document.getElementById('corp-synergy-badge').textContent = `시너지 ${synPct >= 0 ? '+' : ''}${synPct}%${mergedTxt}`;
          document.getElementById('corp-cash-val').textContent = formatKRW(s.corpCash || 0);
          document.getElementById('corp-rev-val').textContent = formatKRW(s.monthlyRev || 0);
          const maSelect = document.getElementById('ma-target-select');
          if (maSelect) {
            const prevVal = maSelect.value;
            const targets = state.stocks
              .filter(x => x.id !== s.id && x.totalShares > 0 && isDelistableMarket(x.market))
              .sort((a, b) => Math.min(1e250, a.price * a.totalShares || 1e250) - Math.min(1e250, b.price * b.totalShares || 1e250));
            if (targets.length === 0) {
              maSelect.innerHTML = '<option value="">인수 가능한 상장사 없음</option>';
            } else {
              maSelect.innerHTML = targets.map(t => {
                const rawMcap = t.price * t.totalShares * 1.1;
                const tMcap = Number.isFinite(rawMcap) ? Math.min(1e250, Math.round(rawMcap)) : 1e250;
                return `<option value="${t.id}">${escapeHtml(t.name)} (인수가 ${formatKRW(tMcap)})</option>`;
              }).join('');
              if (prevVal && targets.some(t => t.id === prevVal)) {
                maSelect.value = prevVal;
              }
            }
          }
        } else {
          ownerPanel.classList.add('hidden');
        }
      }
      const mcapEl = document.getElementById('detail-mcap-info');
      if (s.totalShares) {
        const mcap = s.price * s.totalShares;
        const pct = getStakePct(s, heldQty);
        const pctStr = pct === 0 ? '0.00%' : (pct < 0.01 ? pct.toFixed(5) + '%' : pct.toFixed(2) + '%');
        mcapEl.textContent = `시총 ${formatKRW(mcap)} · 발행 ${formatShares(s.totalShares)} · 내 지분 ${pctStr} · 기업계좌 ${formatKRW(s.corpCash || 0)} · 월매출 ${formatKRW(s.monthlyRev || 0)}`;
      } else {
        mcapEl.textContent = '현물 원자재 · 통화 (지분 인수 대상 아님)';
      }
      document.getElementById('detail-name').textContent = s.name;
      document.getElementById('detail-ticker').textContent = s.ticker + (s.delistWarning ? ' · ⚠️ 상폐예고(정리매매)' : (s.isIpo && (state.day - (s.ipoDay || 0) <= 6) ? ' · 🆕 신규상장' : ''));
      const favBtn = document.getElementById('btn-toggle-fav');
      if (favBtn) {
        const isFav = state.favorites.includes(s.id);
        favBtn.textContent = isFav ? '★' : '☆';
        favBtn.className = isFav
          ? 'px-1.5 py-0.5 rounded bg-yellow-500/20 border border-yellow-500/40 text-xs text-yellow-300 transition'
          : 'px-1.5 py-0.5 rounded bg-card hover:bg-slate-700 border border-border text-xs text-gray-400 hover:text-yellow-300 transition';
      }
      document.getElementById('detail-price').textContent = formatKRW(s.price);

      const diff = s.price - s.prevPrice;
      const pct = s.prevPrice > 0 ? (diff / s.prevPrice) * 100 : 0;
      const changeEl = document.getElementById('detail-change');
      changeEl.textContent = `${diff >= 0 ? '+' : ''}${formatKRW(diff)} (${pct >= 0 ? '+' : ''}${pct.toFixed(2)}%)`;
      changeEl.className = `text-xs sm:text-sm font-semibold tabular-nums ${diff > 0 ? 'text-red-400' : diff < 0 ? 'text-blue-400' : 'text-gray-400'}`;

      const h = state.holdings[s.id];
      const qtyEl = document.getElementById('detail-hold-qty');
      const avgEl = document.getElementById('detail-hold-avg');
      const pnlEl = document.getElementById('detail-hold-pnl');

      if (h && h.qty > 0) {
        const pnl = (s.price - h.avgPrice) * h.qty;
        const pnlPct = ((s.price - h.avgPrice) / h.avgPrice) * 100;
        qtyEl.textContent = `${h.qty.toLocaleString('ko-KR')}주`;
        avgEl.textContent = formatKRW(h.avgPrice);
        pnlEl.textContent = `${pnl >= 0 ? '+' : ''}${formatKRW(pnl)} (${pnlPct >= 0 ? '+' : ''}${pnlPct.toFixed(2)}%)`;
        pnlEl.className = `font-semibold tabular-nums ${pnl > 0 ? 'text-red-400' : pnl < 0 ? 'text-blue-400' : 'text-gray-300'}`;
      } else {
        qtyEl.textContent = '0주';
        avgEl.textContent = '-';
        pnlEl.textContent = '-';
        pnlEl.className = 'font-semibold tabular-nums text-gray-400';
      }

      document.getElementById('stock-memo').value = state.memos[s.id] || '';
      updateChart(s);
    }

    function updateChart(stock) {
      if (typeof Chart === 'undefined') return;
      const ctx = document.getElementById('price-chart').getContext('2d');
      const labels = stock.history.map((_, idx) => `${stock.history.length - 1 - idx}개월전`).map((l, i, arr) => i === arr.length - 1 ? '이번달' : l);
      const first = stock.history[0];
      const last = stock.history[stock.history.length - 1];
      const lineColor = last >= first ? '#ef4444' : '#3b82f6';
      const fillColor = last >= first ? 'rgba(239, 68, 68, 0.12)' : 'rgba(59, 130, 246, 0.12)';

      if (!priceChart) {
        priceChart = new Chart(ctx, {
          type: 'line',
          data: {
            labels,
            datasets: [{
              label: stock.name,
              data: stock.history,
              borderColor: lineColor,
              backgroundColor: fillColor,
              borderWidth: 2,
              pointRadius: 0,
              pointHoverRadius: 4,
              fill: true,
              tension: 0.25
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: { duration: 180 },
            plugins: {
              legend: { display: false },
              tooltip: {
                mode: 'index',
                intersect: false,
                callbacks: {
                  label: (ctxItem) => formatKRW(ctxItem.parsed.y)
                }
              }
            },
            scales: {
              x: {
                grid: { display: false },
                ticks: { color: '#64748b', maxTicksLimit: 6, font: { size: 10 } }
              },
              y: {
                position: 'right',
                grid: { color: 'rgba(38, 49, 71, 0.6)' },
                ticks: {
                  color: '#94a3b8',
                  font: { size: 10 },
                  callback: (val) => Number(val).toLocaleString('ko-KR')
                }
              }
            }
          }
        });
      } else {
        priceChart.data.labels = labels;
        priceChart.data.datasets[0].label = stock.name;
        priceChart.data.datasets[0].data = stock.history;
        priceChart.data.datasets[0].borderColor = lineColor;
        priceChart.data.datasets[0].backgroundColor = fillColor;
        priceChart.update();
      }
    }

    function renderOrderPanel() {
      const s = getStock(state.selectedStockId);
      document.getElementById('order-cash').textContent = formatKRW(state.cash);

      const qtyVal = Math.max(0, parseInt(document.getElementById('input-qty').value, 10) || 0);
      const limitInput = document.getElementById('input-limit-price');
      if (state.orderMode === 'LIMIT' && !limitInput.dataset.userEdited) {
        limitInput.value = s ? s.price : 0;
      }

      const qtyLabel = document.getElementById('order-qty-label');
      const buyBtn = document.getElementById('btn-buy');
      const sellBtn = document.getElementById('btn-sell');
      const qtyBasisWrap = document.getElementById('qty-basis-wrap');

      const liqLbl = document.getElementById('margin-liq-label');
      if (liqLbl) liqLbl.textContent = `레버리지 배율 (손실 ${hasShopItem('shop_sat') ? '-95%' : '-90%'} 시 강제청산)`;
      if (state.orderMode === 'MARGIN') {
        if (qtyBasisWrap) qtyBasisWrap.classList.add('hidden');
        qtyLabel.textContent = '투입 증거금 (원)';
        buyBtn.textContent = `📈 롱 오픈 (${state.selectedLeverage}x)`;
        sellBtn.textContent = `📉 숏 오픈 (${state.selectedLeverage}x)`;
        document.getElementById('order-est-total').textContent = `포지션 규모: ${formatKRW(qtyVal * state.selectedLeverage)}`;
      } else {
        if (qtyBasisWrap) qtyBasisWrap.classList.remove('hidden');
        qtyLabel.textContent = '주문 수량 (주)';
        buyBtn.textContent = '매수하기';
        sellBtn.textContent = '매도하기';
        const unitPrice = state.orderMode === 'LIMIT'
          ? (parseInt(limitInput.value, 10) || (s ? s.price : 0))
          : (s ? s.price : 0);
        document.getElementById('order-est-total').textContent = `예상 금액: ${formatKRW(qtyVal * unitPrice)}`;
      }

      document.querySelectorAll('.qty-basis-btn').forEach(b => {
        const isBuy = b.dataset.qbasis === 'BUY';
        const active = b.dataset.qbasis === (state.qtyBasis || 'BUY');
        b.className = active
          ? `qty-basis-btn px-1.5 py-0.5 rounded ${isBuy ? 'bg-red-600/80' : 'bg-blue-600/80'} text-white transition`
          : 'qty-basis-btn px-1.5 py-0.5 rounded text-gray-400 hover:text-white transition';
      });
    }

    function renderRightPanel() {
      const stockVal = calcStockValue();
      document.getElementById('pf-cash').textContent = formatKRW(state.cash);
      const pfStockValEl = document.getElementById('pf-stock-val');
      if (pfStockValEl) pfStockValEl.textContent = formatKRW(stockVal);

      let spotCost = 0;
      for (const [, h] of Object.entries(state.holdings)) {
        if (h && h.qty > 0) spotCost += h.avgPrice * h.qty;
      }
      let posMargin = 0;
      let posPnl = 0;
      for (const p of state.positions) {
        const s = getStock(p.stockId);
        posMargin += p.margin;
        if (s) posPnl += p.side === 'LONG' ? (s.price - p.entryPrice) * p.qty : (p.entryPrice - s.price) * p.qty;
      }
      const totalCost = spotCost + posMargin;
      const totalPnl = (stockVal - spotCost) + posPnl;
      const totalPct = totalCost > 0 ? (totalPnl / totalCost) * 100 : 0;
      const pfPnlEl = document.getElementById('pf-total-pnl');
      if (pfPnlEl) {
        pfPnlEl.textContent = `${totalPnl >= 0 ? '+' : ''}${formatKRW(totalPnl)} (${totalPct >= 0 ? '+' : ''}${totalPct.toFixed(2)}%)`;
        pfPnlEl.className = `font-bold tabular-nums text-sm ${totalPnl > 0 ? 'text-red-400' : totalPnl < 0 ? 'text-blue-400' : 'text-gray-400'}`;
      }

      const estDiv = calcEstimatedWeeklyDividend();
      const estRent = calcEstimatedDailyRent();
      const monthsToDivPf = 3 - (state.day % 3);
      const pfDivDdayEl = document.getElementById('pf-div-dday');
      if (pfDivDdayEl) pfDivDdayEl.textContent = monthsToDivPf === 1 ? '(다음 달)' : `(${monthsToDivPf}개월 뒤)`;
      const pfEstDivEl = document.getElementById('pf-est-div');
      if (pfEstDivEl) pfEstDivEl.textContent = `+${formatKRW(estDiv)}`;
      const pfEstRentEl = document.getElementById('pf-est-rent');
      if (pfEstRentEl) pfEstRentEl.textContent = `+${formatKRW(estRent)}/월`;
      const pfMonthlyPassiveEl = document.getElementById('pf-est-monthly-passive');
      if (pfMonthlyPassiveEl) pfMonthlyPassiveEl.textContent = `+${formatKRW(estRent + Math.round(estDiv / 3))}/월`;
      const reDailyRentEl = document.getElementById('re-daily-rent');
      if (reDailyRentEl) reDailyRentEl.textContent = `+${formatKRW(estRent)}/월`;
      const gCash = document.getElementById('gamble-cash');
      if (gCash) gCash.textContent = formatKRW(state.cash);

      document.querySelectorAll('.gamble-subtab-btn').forEach(b => {
        const gt = b.dataset.gambletab;
        const active = gt === (state.gambleTab || 'DICE');
        const activeBg = gt === 'GACHA' ? 'bg-fuchsia-600 text-white' : 'bg-amber-600 text-white';
        const inactiveTxt = gt === 'GACHA' ? 'text-fuchsia-300' : 'text-amber-300';
        b.className = active
          ? `gamble-subtab-btn py-1.5 rounded-lg ${activeBg} transition`
          : `gamble-subtab-btn py-1.5 rounded-lg bg-card ${inactiveTxt} hover:text-white border border-border transition`;
      });
      ['DICE', 'GACHA'].forEach(t => {
        const el = document.getElementById('gamble-view-' + t.toLowerCase());
        if (el) el.classList.toggle('hidden', (state.gambleTab || 'DICE') !== t);
      });

      const medals = state.gachaMedals || [];
      const medalCountEl = document.getElementById('gacha-medal-count');
      if (medalCountEl) medalCountEl.textContent = `${medals.length} / ${GACHA_MEDALS.length} 수집`;
      const medalsGrid = document.getElementById('gacha-medals-grid');
      if (medalsGrid) {
        medalsGrid.innerHTML = GACHA_MEDALS.map(m => {
          const got = medals.includes(m.id);
          return `
            <div class="p-1.5 rounded-lg border text-center ${got ? 'border-amber-400/60 bg-amber-500/15 text-amber-200' : 'border-border bg-panel/60 text-gray-500 opacity-60'}">
              <div class="text-base">${got ? m.icon : '❔'}</div>
              <div class="truncate font-semibold mt-0.5">${got ? m.name : '미획득'}</div>
            </div>
          `;
        }).join('');
      }
      const gachaTiersEl = document.getElementById('gacha-tiers-list');
      if (gachaTiersEl) {
        gachaTiersEl.innerHTML = GACHA_TIERS.map(t => `
          <div class="p-2.5 rounded-xl border border-border bg-bg/80 space-y-2">
            <div class="flex items-center justify-between gap-2">
              <div class="min-w-0">
                <div class="text-xs font-bold text-white">${t.icon} ${t.name}</div>
                <div class="text-[10.5px] text-gray-400">${t.desc}</div>
              </div>
              <span class="shrink-0 text-xs font-bold text-amber-300 tabular-nums">${formatKRW(t.cost)}</span>
            </div>
            <div class="grid grid-cols-2 gap-1.5">
              <button data-gacha-tier="${t.id}" data-gacha-cnt="1" class="gacha-pull-btn py-1.5 rounded-lg bg-fuchsia-600 hover:bg-fuchsia-500 active:scale-95 text-white text-[11px] font-bold transition">1회 뽑기</button>
              <button data-gacha-tier="${t.id}" data-gacha-cnt="10" class="gacha-pull-btn py-1.5 rounded-lg bg-gradient-to-r from-fuchsia-600 to-amber-500 hover:from-fuchsia-500 hover:to-amber-400 active:scale-95 text-white text-[11px] font-bold transition">10연차 (${formatKRW(t.cost * 10)})</button>
            </div>
          </div>
        `).join('');
      }
      const gachaLogEl = document.getElementById('gacha-result-log');
      if (gachaLogEl) {
        const hist = state.gachaHistory || [];
        gachaLogEl.innerHTML = hist.length === 0
          ? '<p class="text-center py-3 text-gray-500">아직 뽑기 기록이 없습니다.</p>'
          : hist.map(h => `<div class="px-2 py-1 rounded bg-panel/80 border border-border/60 ${h.isJackpot ? 'text-amber-300 font-semibold' : 'text-gray-300'}">${h.text}</div>`).join('');
      }

      const posCountEl = document.getElementById('pf-pos-count');
      const posListEl = document.getElementById('pf-positions-list');
      posCountEl.textContent = state.positions.length;
      const closeAllPosBtn = document.getElementById('btn-close-all-pos');
      if (closeAllPosBtn) closeAllPosBtn.disabled = state.positions.length === 0;
      const holdingEntries = Object.entries(state.holdings).filter(([, h]) => h && h.qty > 0);
      const sellAllHoldBtn = document.getElementById('btn-sell-all-holdings');
      if (sellAllHoldBtn) sellAllHoldBtn.disabled = holdingEntries.length === 0;
      if (state.positions.length === 0) {
        posListEl.innerHTML = `<p class="text-xs text-gray-500 text-center py-3">보유 중인 롱/숏 포지션이 없습니다.</p>`;
      } else {
        posListEl.innerHTML = state.positions.map(p => {
          const s = getStock(p.stockId);
          if (!s) return '';
          const pnl = p.side === 'LONG' ? (s.price - p.entryPrice) * p.qty : (p.entryPrice - s.price) * p.qty;
          const roe = (pnl / p.margin) * 100;
          const pnlColor = pnl > 0 ? 'text-red-400' : pnl < 0 ? 'text-blue-400' : 'text-gray-300';
          const sideBadge = p.side === 'LONG'
            ? `<span class="px-1.5 py-0.5 rounded bg-red-500/20 text-red-300 text-[10px] font-bold">롱 ${p.leverage}x</span>`
            : `<span class="px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300 text-[10px] font-bold">숏 ${p.leverage}x</span>`;
          const tpSlTags = [
            p.tpPct ? `<span class="px-1 py-0.5 rounded bg-red-500/15 text-red-300 text-[9.5px]">TP +${p.tpPct}%</span>` : '',
            p.slPct ? `<span class="px-1 py-0.5 rounded bg-blue-500/15 text-blue-300 text-[9.5px]">SL -${p.slPct}%</span>` : ''
          ].filter(Boolean).join(' ');
          return `
            <div class="bg-bg/70 border border-border rounded-lg p-2.5 flex items-center justify-between gap-2">
              <div class="min-w-0">
                <div class="flex items-center gap-1.5 flex-wrap">${sideBadge} <span class="text-xs font-bold text-white truncate">${s.name}</span> ${tpSlTags}</div>
                <div class="text-[11px] text-gray-400 tabular-nums mt-0.5">진입 ${formatKRW(p.entryPrice)} · 증거금 ${formatKRW(p.margin)}</div>
                <div class="text-[11px] font-semibold tabular-nums ${pnlColor}">${pnl >= 0 ? '+' : ''}${formatKRW(pnl)} (${roe >= 0 ? '+' : ''}${roe.toFixed(1)}%)</div>
              </div>
              <button data-close-pos="${p.id}" class="close-pos-btn shrink-0 px-2.5 py-1.5 rounded bg-card hover:bg-slate-700 border border-border text-[11px] font-semibold text-white transition">청산</button>
            </div>
          `;
        }).join('');
      }

      const annualRate = (state.macro.rate + 1.5) * (hasShopItem('shop_jet') ? 0.5 : 1);
      const loanLimit = calcLoanLimit();
      const loanAvail = Math.max(0, loanLimit - state.loan);
      document.getElementById('bank-rate-label').textContent = `연 ${annualRate.toFixed(2)}%${hasShopItem('shop_jet') ? ' (전용기 50%↓)' : ''}`;
      document.getElementById('bank-loan-amt').textContent = formatKRW(state.loan);
      document.getElementById('bank-loan-avail').textContent = formatKRW(loanAvail);
      const monthsToDiv = 3 - (state.day % 3);
      document.getElementById('bank-div-countdown').textContent = monthsToDiv === 1 ? '다음 달 배당!' : `다음 분기배당 ${monthsToDiv}개월 뒤`;
      document.getElementById('bank-est-dividend').textContent = formatKRW(calcEstimatedWeeklyDividend());

      const flex = state.flexStats || { bioAge: 30, totalSpent: 0, counts: {} };
      const cStage = Math.max(0, Math.min(COSMIC_PROJECTS.length, state.cosmicStage || 0));
      const gStage = Math.max(0, Math.min(GATE_PROJECTS.length, state.gateStage || 0));
      const buffTotal = SHOP_ITEMS.length;
      const buffOwned = SHOP_ITEMS.filter(i => hasShopItem(i.id)).length;
      const totalFlexCount = Object.values(flex.counts || {}).reduce((a, b) => a + (b || 0), 0);
      document.getElementById('shop-badge').textContent = buffOwned + cStage + gStage;
      document.getElementById('shop-owned-count').textContent = `버프 ${buffOwned}/${buffTotal} · 우주 ${cStage}/${COSMIC_PROJECTS.length} · 게이트 ${gStage}/${GATE_PROJECTS.length} · 사치품 ${totalFlexCount}회`;
      document.getElementById('flex-bio-age').textContent = `${flex.bioAge}세`;
      document.getElementById('flex-cosmic-stage').textContent = `${cStage}/${COSMIC_PROJECTS.length}단계`;
      const flexGateEl = document.getElementById('flex-gate-stage');
      if (flexGateEl) flexGateEl.textContent = `${gStage}/${GATE_PROJECTS.length}단계`;
      document.getElementById('flex-total-spent').textContent = formatKRW(flex.totalSpent || 0);

      document.querySelectorAll('.shop-subtab-btn').forEach(b => {
        const st = b.dataset.shoptab;
        const active = st === state.shopTab;
        const activeColor = st === 'COSMIC' ? 'bg-sky-600 text-white'
          : st === 'GATE' ? 'bg-rose-600 text-white'
          : st === 'NIGHT' ? 'bg-pink-600 text-white'
          : st === 'FLEX' ? 'bg-amber-600 text-white'
          : 'bg-fuchsia-600 text-white';
        const inactiveText = st === 'COSMIC' ? 'text-sky-300'
          : st === 'GATE' ? 'text-rose-300'
          : st === 'NIGHT' ? 'text-pink-300'
          : st === 'FLEX' ? 'text-amber-300'
          : 'text-gray-300';
        b.className = active
          ? `shop-subtab-btn py-1.5 rounded-lg ${activeColor} transition`
          : `shop-subtab-btn py-1.5 rounded-lg bg-card ${inactiveText} hover:text-white border border-border transition`;
      });

      if (state.shopTab === 'COSMIC') {
        const pct = Math.round((cStage / COSMIC_PROJECTS.length) * 100);
        const cInc = calcCosmicMonthlyIncome();
        const cRaidDone = state.cosmicRaidDay === state.day;
        const headerCard = `
          <div class="p-3 rounded-xl border border-sky-500/40 bg-sky-950/25 space-y-2 mb-1">
            <div class="flex items-center justify-between text-xs">
              <span class="font-bold text-sky-300">현재 칭호: <span class="text-amber-300">${getCurrentCosmicRank()}</span></span>
              <span class="text-gray-300 tabular-nums font-bold">${cStage} / ${COSMIC_PROJECTS.length}</span>
            </div>
            <div class="w-full h-2 rounded-full bg-bg overflow-hidden border border-border">
              <div class="h-full bg-gradient-to-r from-sky-500 via-indigo-500 to-amber-400 transition-all" style="width:${pct}%"></div>
            </div>
            <div class="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px]">
              <div class="text-sky-200 tabular-nums">
                월 우주 세수: <strong class="text-emerald-300">+${formatKRW(cInc)}</strong>
                ${cStage > 0 ? `<span class="text-sky-400/90 ml-1.5">· 우주/AI 탄력 +${(cStage * 0.15).toFixed(2)}%</span>` : ''}
              </div>
              ${cStage > 0
                ? (cRaidDone
                  ? '<span class="px-2 py-1 rounded bg-slate-800 text-gray-400 text-[10.5px] font-semibold">🚀 이번 달 채굴 완료</span>'
                  : '<button class="cosmic-raid-btn px-2.5 py-1 rounded bg-sky-600 hover:bg-sky-500 active:scale-95 text-white text-[10.5px] font-bold transition shadow">🚀 성간 자원 채굴 (월 1회)</button>')
                : '<span class="text-gray-500 text-[10.5px]">1단계 해금 시 채굴·월세 오픈</span>'}
            </div>
          </div>
        `;
        const stagesHtml = COSMIC_PROJECTS.map(p => {
          const done = cStage >= p.stage;
          const isNext = cStage + 1 === p.stage;
          return `
            <div class="p-2.5 rounded-xl border ${done ? 'border-emerald-500/45 bg-emerald-950/20' : isNext ? 'border-sky-500/60 bg-sky-950/25' : 'border-border bg-bg/50 opacity-65'} flex items-center justify-between gap-2.5">
              <div class="min-w-0">
                <div class="flex items-center gap-1.5 flex-wrap">
                  <span class="text-sm">${p.icon}</span>
                  <span class="text-xs font-bold text-white">${p.stage}단계 · ${p.name}</span>
                  <span class="px-1.5 py-0.5 rounded ${p.kind === 'TECH' ? 'bg-purple-500/25 text-purple-300' : 'bg-sky-500/20 text-sky-300'} text-[9px] font-bold">${p.kind === 'TECH' ? '🔬 핵심기술' : '🚩 영토정복'}</span>
                  <span class="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[9.5px] font-bold">${p.titleRank}</span>
                </div>
                <div class="text-[11px] text-gray-400 mt-0.5">${p.desc}</div>
                <div class="text-[10.5px] text-emerald-300/95 mt-0.5">✨ 월 세수 +${formatKRW(p.monthlyIncome || 0)} · ${p.perk || ''}</div>
                <div class="text-[11px] font-bold text-sky-300 tabular-nums mt-0.5">${formatKRW(p.cost)}</div>
              </div>
              ${done
                ? '<span class="shrink-0 px-2.5 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-300 text-[11px] font-bold">✅ 점령 완료</span>'
                : isNext
                  ? `<button data-cosmic-stage="${p.stage}" class="buy-cosmic-btn shrink-0 px-2.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 active:scale-95 text-white text-[11px] font-bold transition shadow">정복 실행</button>`
                  : '<span class="shrink-0 px-2 py-1.5 rounded-lg bg-slate-800 text-gray-500 text-[10.5px] font-bold">🔒 잠김</span>'}
            </div>
          `;
        }).join('');
        document.getElementById('shop-items-list').innerHTML = headerCard + stagesHtml;
      } else if (state.shopTab === 'GATE') {
        const pct = Math.round((gStage / GATE_PROJECTS.length) * 100);
        const gInc = calcGateMonthlyIncome();
        const gRaidDone = state.gateRaidDay === state.day;
        const headerCard = `
          <div class="p-3 rounded-xl border border-rose-500/40 bg-rose-950/25 space-y-2 mb-1">
            <div class="flex items-center justify-between text-xs">
              <span class="font-bold text-rose-300">헌터 칭호: <span class="text-amber-300">${getCurrentGateRank()}</span></span>
              <span class="text-gray-300 tabular-nums font-bold">${gStage} / ${GATE_PROJECTS.length}</span>
            </div>
            <div class="w-full h-2 rounded-full bg-bg overflow-hidden border border-border">
              <div class="h-full bg-gradient-to-r from-rose-500 via-fuchsia-500 to-amber-400 transition-all" style="width:${pct}%"></div>
            </div>
            <div class="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px]">
              <div class="text-rose-200 tabular-nums">
                월 마정석 수익: <strong class="text-emerald-300">+${formatKRW(gInc)}</strong>
                ${gStage > 0 ? `<span class="text-rose-400/90 ml-1.5">· 바이오/메타 탄력 +${(gStage * 0.12).toFixed(2)}%</span>` : ''}
              </div>
              ${gStage > 0
                ? (gRaidDone
                  ? '<span class="px-2 py-1 rounded bg-slate-800 text-gray-400 text-[10.5px] font-semibold">⚔️ 이번 달 토벌 완료</span>'
                  : '<button class="gate-raid-btn px-2.5 py-1 rounded bg-rose-600 hover:bg-rose-500 active:scale-95 text-white text-[10.5px] font-bold transition shadow">⚔️ 게이트 보스 토벌 (월 1회)</button>')
                : '<span class="text-gray-500 text-[10.5px]">1단계 각성 시 보스 토벌 오픈</span>'}
            </div>
          </div>
        `;
        const stagesHtml = GATE_PROJECTS.map(p => {
          const done = gStage >= p.stage;
          const isNext = gStage + 1 === p.stage;
          return `
            <div class="p-2.5 rounded-xl border ${done ? 'border-emerald-500/45 bg-emerald-950/20' : isNext ? 'border-rose-500/60 bg-rose-950/25' : 'border-border bg-bg/50 opacity-65'} flex items-center justify-between gap-2.5">
              <div class="min-w-0">
                <div class="flex items-center gap-1.5 flex-wrap">
                  <span class="text-sm">${p.icon}</span>
                  <span class="text-xs font-bold text-white">${p.stage}단계 · ${p.name}</span>
                  <span class="px-1.5 py-0.5 rounded ${p.kind === 'AWAKEN' ? 'bg-purple-500/25 text-purple-300' : 'bg-rose-500/20 text-rose-300'} text-[9px] font-bold">${p.kind === 'AWAKEN' ? '⚡ 각성·마도' : '⚔️ 게이트·군주'}</span>
                  <span class="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[9.5px] font-bold">${p.titleRank}</span>
                </div>
                <div class="text-[11px] text-gray-400 mt-0.5">${p.desc}</div>
                <div class="text-[10.5px] text-emerald-300/95 mt-0.5">✨ 월 수익 +${formatKRW(p.monthlyIncome || 0)} · ${p.perk || ''}</div>
                <div class="text-[11px] font-bold text-rose-300 tabular-nums mt-0.5">${formatKRW(p.cost)}</div>
              </div>
              ${done
                ? '<span class="shrink-0 px-2.5 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-300 text-[11px] font-bold">✅ 정복 완료</span>'
                : isNext
                  ? `<button data-gate-stage="${p.stage}" class="buy-gate-btn shrink-0 px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 active:scale-95 text-white text-[11px] font-bold transition shadow">공략 실행</button>`
                  : '<span class="shrink-0 px-2 py-1.5 rounded-lg bg-slate-800 text-gray-500 text-[10.5px] font-bold">🔒 잠김</span>'}
            </div>
          `;
        }).join('');
        document.getElementById('shop-items-list').innerHTML = headerCard + stagesHtml;
      } else if (state.shopTab === 'NIGHT') {
        document.getElementById('shop-items-list').innerHTML = NIGHTLIFE_ITEMS.map(item => {
          const badge = '';
          return `
            <div class="p-2.5 rounded-xl border border-pink-500/35 bg-pink-950/15 flex items-center justify-between gap-2.5">
              <div class="min-w-0">
                <div class="flex items-center gap-1.5 flex-wrap">
                  <span class="text-sm">${item.icon}</span>
                  <span class="text-xs font-bold text-white truncate">${item.name}</span>
                  <span class="px-1.5 py-0.5 rounded bg-pink-500/25 text-pink-300 text-[9px] font-bold">💋 유흥·향락</span>
                  ${badge}
                </div>
                <div class="text-[11px] text-gray-300 mt-0.5">${item.desc}</div>
                <div class="text-[11px] font-bold text-pink-300 tabular-nums mt-0.5">${formatKRW(item.price)}</div>
              </div>
              <button data-buy-flex="${item.id}" class="buy-flex-btn shrink-0 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition bg-pink-600 hover:bg-pink-500 active:scale-95 text-white">즐기기</button>
            </div>
          `;
        }).join('');
      } else if (state.shopTab === 'FLEX') {
        document.getElementById('shop-items-list').innerHTML = COLLECTION_ITEMS.map(item => {
          const cnt = (flex.counts && flex.counts[item.id]) || 0;
          const badge = cnt > 0
            ? `<span class="px-1.5 py-0.5 rounded bg-amber-500/25 text-amber-300 text-[9.5px] font-bold">보유 ${cnt}점</span>`
            : '';
          const sellBtn = cnt > 0
            ? `<button data-sell-collect="${item.id}" class="sell-collect-btn px-2 py-1.5 rounded-lg text-[10.5px] font-bold transition bg-slate-700 hover:bg-slate-600 text-gray-200" title="70% 가격으로 경매 매각">매각 70%</button>`
            : '';
          return `
            <div class="p-2.5 rounded-xl border border-amber-500/30 bg-bg/80 flex items-center justify-between gap-2.5">
              <div class="min-w-0">
                <div class="flex items-center gap-1.5 flex-wrap">
                  <span class="text-sm">${item.icon}</span>
                  <span class="text-xs font-bold text-white truncate">${item.name}</span>
                  <span class="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[9px] font-bold">💎 명품·수집</span>
                  ${badge}
                </div>
                <div class="text-[11px] text-gray-400 mt-0.5">${item.desc}</div>
                <div class="text-[11px] font-bold text-amber-300 tabular-nums mt-0.5">${formatKRW(item.price)}</div>
              </div>
              <div class="flex items-center gap-1 shrink-0">
                <button data-buy-flex="${item.id}" class="buy-flex-btn px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition bg-amber-600 hover:bg-amber-500 active:scale-95 text-white">수집</button>
                ${sellBtn}
              </div>
            </div>
          `;
        }).join('');
      } else {
        const specialHtml = SPECIAL_REPEATABLE_ITEMS.map(item => {
          const cnt = (flex.counts && flex.counts[item.id]) || 0;
          const badge = `<span class="px-1.5 py-0.5 rounded bg-emerald-500/25 text-emerald-300 text-[9.5px] font-bold">${cnt}회 시술 (${flex.bioAge}세)</span>`;
          return `
            <div class="p-2.5 rounded-xl border border-amber-500/45 bg-amber-950/20 flex items-center justify-between gap-2.5">
              <div class="min-w-0">
                <div class="flex items-center gap-1.5 flex-wrap">
                  <span class="text-sm">${item.icon}</span>
                  <span class="text-xs font-bold text-white truncate">${item.name}</span>
                  <span class="px-1.5 py-0.5 rounded bg-amber-500/25 text-amber-300 text-[9px] font-bold">특별 반복</span>
                  ${badge}
                </div>
                <div class="text-[11px] text-gray-300 mt-0.5">${item.desc}</div>
                <div class="text-[11px] font-bold text-amber-300 tabular-nums mt-0.5">${formatKRW(item.price)}</div>
              </div>
              <button data-buy-flex="${item.id}" class="buy-flex-btn shrink-0 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition bg-amber-600 hover:bg-amber-500 active:scale-95 text-white">구매</button>
            </div>
          `;
        }).join('');

        const buffHtml = SHOP_ITEMS.map(item => {
          const owned = hasShopItem(item.id);
          return `
            <div class="p-2.5 rounded-xl border ${owned ? 'border-fuchsia-500/50 bg-fuchsia-950/20' : 'border-border bg-bg/80'} flex items-center justify-between gap-2.5">
              <div class="min-w-0">
                <div class="flex items-center gap-1.5 flex-wrap">
                  <span class="text-sm">${item.icon}</span>
                  <span class="text-xs font-bold text-white truncate">${item.name}</span>
                  <span class="px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 text-[9px] font-bold">고유 버프</span>
                  ${owned ? '<span class="px-1.5 py-0.5 rounded bg-fuchsia-500/25 text-fuchsia-300 text-[9.5px] font-bold">보유중</span>' : ''}
                </div>
                <div class="text-[11px] text-gray-400 mt-0.5">${item.desc}</div>
                <div class="text-[11px] font-bold text-amber-300 tabular-nums mt-0.5">${formatKRW(item.price)}</div>
              </div>
              <button data-buy-shop="${item.id}" class="buy-shop-btn shrink-0 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition ${owned ? 'bg-slate-700 text-gray-400 cursor-not-allowed' : 'bg-fuchsia-600 hover:bg-fuchsia-500 text-white'}" ${owned ? 'disabled' : ''}>${owned ? '보유됨' : '구매'}</button>
            </div>
          `;
        }).join('');

        document.getElementById('shop-items-list').innerHTML = specialHtml + buffHtml;
      }

      const activeReTab = state.reTab || 'CITY';
      document.getElementById('re-total-val').textContent = formatKRW(calcRealEstateValue());
      document.querySelectorAll('.re-subtab-btn').forEach(b => {
        const rt = b.dataset.retab;
        const active = rt === activeReTab;
        const activeColor = rt === 'FARM' ? 'bg-lime-600 text-white' : rt === 'MINE' ? 'bg-amber-600 text-white' : 'bg-emerald-600 text-white';
        const inactiveTxt = rt === 'FARM' ? 'text-lime-300' : rt === 'MINE' ? 'text-amber-300' : 'text-emerald-300';
        b.className = active
          ? `re-subtab-btn py-1.5 rounded-lg ${activeColor} transition`
          : `re-subtab-btn py-1.5 rounded-lg bg-card ${inactiveTxt} hover:text-white border border-border transition`;
      });
      document.querySelectorAll('.re-batch-btn').forEach(b => {
        const val = b.dataset.rebatch;
        if (val === 'MAX') {
          b.textContent = '최대';
        } else {
          const num = parseInt(val, 10);
          b.textContent = activeReTab === 'CITY' ? `${(num * 100).toLocaleString()}평` : `${num.toLocaleString()}구좌`;
        }
      });

      const reQ = state.reSearchQuery.trim().toLowerCase();
      const filteredRe = state.realEstate.filter(l => (l.category || 'CITY') === activeReTab && (!reQ || l.country.toLowerCase().includes(reQ) || l.city.toLowerCase().includes(reQ) || l.name.toLowerCase().includes(reQ)));
      document.getElementById('realestate-list').innerHTML = filteredRe.map(l => {
        const diff = l.price - l.prevPrice;
        const pct = l.prevPrice > 0 ? (diff / l.prevPrice) * 100 : 0;
        const pctColor = diff > 0 ? 'text-red-400' : diff < 0 ? 'text-blue-400' : 'text-gray-400';
        const isCity = (l.category || 'CITY') === 'CITY';
        const unitLabel = isCity ? '100평' : '1구좌';
        const ownedBadge = l.owned > 0
          ? `<span class="px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 text-[10px] font-bold">${isCity ? (l.owned * 100).toLocaleString() + '평' : l.owned.toLocaleString() + '구좌'} 보유</span>`
          : '';
        const countryBadgeClass = l.category === 'FARM' ? 'bg-lime-500/20 text-lime-300' : l.category === 'MINE' ? 'bg-amber-500/20 text-amber-300' : 'bg-emerald-500/20 text-emerald-300';
        const buyBtnLabel = state.reBatchSize === 'MAX' ? '최대 매수' : (isCity ? (state.reBatchSize * 100).toLocaleString() + '평 매수' : state.reBatchSize.toLocaleString() + '구좌 매수');
        const sellBtnLabel = state.reBatchSize === 'MAX' ? '전량 매도' : (isCity ? (state.reBatchSize * 100).toLocaleString() + '평 매도' : state.reBatchSize.toLocaleString() + '구좌 매도');
        const monthlyItemIncome = calcLandMonthlyIncome(l);

        let buildSection = '';
        if (isCity) {
          const b = l.buildings || { large: 0, landmark: 0, mega: 0 };
          const buildRows = Object.values(CITY_BUILDINGS).map(spec => {
            const cnt = b[spec.key] || 0;
            const hasLand = l.owned >= spec.reqUnits;
            const buildOnlyCost = Math.round(l.price * spec.reqUnits * spec.costMult);
            const fullBuyCost = Math.round(l.price * spec.reqUnits * (1 + spec.costMult));
            const actionCost = hasLand ? buildOnlyCost : fullBuyCost;
            const canAfford = state.cash >= actionCost;
            const modeLabel = hasLand ? `🔨 보유 토지 건설 (필요 ${spec.reqPyeong.toLocaleString()}평)` : `🏢 토지+건물 일괄 매수 (필요 ${spec.reqPyeong.toLocaleString()}평 포함)`;
            return `
              <div class="flex items-center justify-between gap-1.5 py-1 border-t border-border/40 text-[10.5px]">
                <div class="min-w-0">
                  <span class="font-bold text-gray-200">${spec.icon} ${spec.name}</span>
                  ${cnt > 0 ? `<span class="ml-1 px-1.5 py-0.5 rounded bg-indigo-500/25 text-indigo-200 text-[9.5px] font-bold">${cnt}채</span>` : ''}
                  <div class="text-[9.5px] text-gray-400 tabular-nums">${modeLabel} · ${formatKRW(actionCost)}</div>
                </div>
                <div class="flex items-center gap-1 shrink-0">
                  <button data-build-land="${l.id}" data-build-type="${spec.key}" class="re-build-btn px-2 py-1 rounded font-bold text-[10px] transition ${canAfford ? (hasLand ? 'bg-amber-600 hover:bg-amber-500 text-white' : 'bg-emerald-600 hover:bg-emerald-500 text-white') : 'bg-card border border-border text-gray-400'}">${hasLand ? '건설' : '매수'}</button>
                  <button data-build-sell-land="${l.id}" data-build-sell-type="${spec.key}" class="re-build-sell-btn px-2 py-1 rounded bg-blue-600/80 hover:bg-blue-500 text-white font-bold text-[10px] transition disabled:opacity-30" ${cnt <= 0 ? 'disabled' : ''}>매도</button>
                </div>
              </div>
            `;
          }).join('');
          buildSection = `<div class="pt-0.5 space-y-0.5">${buildRows}</div>`;
        }

        const linkedStock = (l.category === 'MINE' && l.linkedStockId) ? getStock(l.linkedStockId) : null;
        const linkedBadge = linkedStock
          ? `<span class="px-1.5 py-0.5 rounded bg-orange-500/20 text-orange-300 text-[9.5px] font-bold">연동: ${linkedStock.ticker}</span>`
          : '';
        let farmCropSection = '';
        let farmCropBadge = '';
        if (l.category === 'FARM') {
          const agriStocks = state.stocks.filter(st => st.market === 'AGRI');
          const allocs = syncFarmAlloc(l);
          const affLabels = { GRAIN: '곡물', TROPICAL: '열대', SPECIALTY: '특용', BIO: '바이오' };
          const affText = affLabels[l.affinityGroup] || '일반';
          const activeNames = allocs.filter(a => a.units > 0 || allocs.length === 1).map(a => {
            const c = getStock(a.stockId);
            return c ? `${escapeHtml(c.name.split(' ')[0])}${l.owned > 0 ? '(' + a.units + ')' : ''}` : '';
          }).filter(Boolean);
          farmCropBadge = `<span class="px-1.5 py-0.5 rounded bg-lime-500/20 text-lime-300 text-[9.5px] font-bold">🌱 적성:${affText}+15%</span>`;
          if (l.prepMonths > 0) {
            farmCropBadge += ` <span class="px-1.5 py-0.5 rounded bg-amber-500/25 text-amber-300 text-[9.5px] font-bold">🚜 파종준비(수익50%)</span>`;
          }
          const slotRows = allocs.map((sl, idx) => {
            const curCrop = getStock(sl.stockId);
            const cropRatio = getCropYieldMult(curCrop);
            const isAff = curCrop && l.affinityGroup && curCrop.agriGroup === l.affinityGroup;
            return `
              <div class="space-y-1 ${idx > 0 ? 'pt-1 border-t border-border/30' : ''}">
                <div class="flex items-center justify-between gap-1.5">
                  <select data-farm-land="${l.id}" data-slot-idx="${idx}" class="farm-crop-select bg-card border border-border rounded px-1.5 py-0.5 text-[10.5px] text-white flex-1 min-w-0">
                    ${agriStocks.map(ag => {
                      const mark = ag.agriGroup === l.affinityGroup ? '★' : '';
                      return `<option value="${ag.id}" ${ag.id === sl.stockId ? 'selected' : ''}>${mark}${escapeHtml(ag.name)} (${formatKRW(ag.price)})</option>`;
                    }).join('')}
                  </select>
                  <span class="text-[10px] tabular-nums shrink-0 ${isAff ? 'text-lime-300 font-bold' : 'text-gray-300'}">${sl.units}구좌 · ×${cropRatio.toFixed(2)}${isAff ? '(+15%)' : ''}</span>
                  ${idx > 0 ? `<button data-farm-land="${l.id}" data-slot-idx="${idx}" class="farm-del-slot-btn px-1.5 py-0.5 rounded bg-card hover:bg-red-950/60 border border-border text-[10px] text-gray-400 hover:text-red-300" title="구획 삭제">✕</button>` : ''}
                </div>
                ${idx > 0 && l.owned > 0 ? `
                  <div class="flex items-center justify-end gap-1 text-[9.5px]">
                    <span class="text-gray-500 mr-auto">구좌 배분 이동 (2% 개간비):</span>
                    <button data-farm-land="${l.id}" data-slot-idx="${idx}" data-delta="-5" class="farm-move-btn px-1.5 py-0.5 rounded bg-card hover:bg-slate-700 border border-border text-blue-300 font-bold">-5</button>
                    <button data-farm-land="${l.id}" data-slot-idx="${idx}" data-delta="-1" class="farm-move-btn px-1.5 py-0.5 rounded bg-card hover:bg-slate-700 border border-border text-blue-300 font-bold">-1</button>
                    <button data-farm-land="${l.id}" data-slot-idx="${idx}" data-delta="1" class="farm-move-btn px-1.5 py-0.5 rounded bg-card hover:bg-slate-700 border border-border text-red-300 font-bold">+1</button>
                    <button data-farm-land="${l.id}" data-slot-idx="${idx}" data-delta="5" class="farm-move-btn px-1.5 py-0.5 rounded bg-card hover:bg-slate-700 border border-border text-red-300 font-bold">+5</button>
                    <button data-farm-land="${l.id}" data-slot-idx="${idx}" data-delta="10" class="farm-move-btn px-1.5 py-0.5 rounded bg-card hover:bg-slate-700 border border-border text-red-300 font-bold">+10</button>
                  </div>
                ` : ''}
              </div>
            `;
          }).join('');
          farmCropSection = `
            <div class="pt-1.5 border-t border-border/40 text-[10.5px] space-y-1.5">
              <div class="flex items-center justify-between gap-1.5 flex-wrap">
                <span class="text-lime-300 font-semibold">🌾 작물 배분 (${allocs.length}/4 · 변경시 2%+1개월 50%)</span>
                <div class="flex items-center gap-1">
                  ${allocs.length < 4 ? `<button data-farm-land="${l.id}" class="farm-add-slot-btn px-1.5 py-0.5 rounded bg-lime-700/80 hover:bg-lime-600 text-white text-[10px] font-bold">+구획</button>` : ''}
                  ${allocs.length >= 2 && l.owned >= 2 ? `<button data-farm-land="${l.id}" class="farm-split-btn px-1.5 py-0.5 rounded bg-emerald-700/80 hover:bg-emerald-600 text-white text-[10px] font-bold">⚖️균등</button>` : ''}
                </div>
              </div>
              <div class="space-y-1.5 bg-panel/60 rounded-lg p-1.5 border border-border/40">
                ${slotRows}
              </div>
            </div>
          `;
        }

        return `
          <div class="bg-bg/80 border border-border rounded-xl p-2.5 space-y-2">
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <div class="flex items-center gap-1.5 flex-wrap">
                  <span class="px-1.5 py-0.5 rounded ${countryBadgeClass} text-[10px] font-bold">${l.country}</span>
                  <span class="text-xs font-bold text-white">${l.city}</span>
                  ${linkedBadge}
                  ${farmCropBadge}
                  ${ownedBadge}
                </div>
                <div class="text-[11px] text-gray-400 mt-0.5">${l.name} · 월간 수익 ${(l.yieldRate * 6 * 100).toFixed(2)}%${monthlyItemIncome > 0 ? ` (<strong class="text-emerald-300">+${formatKRW(monthlyItemIncome)}/월</strong>)` : ''}</div>
              </div>
              <div class="text-right shrink-0">
                <div class="text-xs font-bold text-white tabular-nums">${formatKRW(l.price)} <span class="text-[10px] text-gray-400 font-normal">/ ${unitLabel}</span></div>
                <div class="text-[10px] font-semibold tabular-nums ${pctColor}">${pct >= 0 ? '+' : ''}${pct.toFixed(2)}%</div>
              </div>
            </div>
            <div class="grid grid-cols-2 gap-1.5">
              <button data-re-buy="${l.id}" class="re-buy-btn py-1 rounded bg-red-600/80 hover:bg-red-500 text-white text-[11px] font-bold transition">${buyBtnLabel}</button>
              <button data-re-sell="${l.id}" class="re-sell-btn py-1 rounded bg-blue-600/80 hover:bg-blue-500 text-white text-[11px] font-bold transition disabled:opacity-35" ${l.owned <= 0 ? 'disabled' : ''}>${sellBtnLabel}</button>
            </div>
            ${buildSection}
            ${farmCropSection}
          </div>
        `;
      }).join('');

      const holdingsList = document.getElementById('pf-holdings-list');
      if (holdingEntries.length === 0) {
        holdingsList.innerHTML = `<p class="text-xs text-gray-500 text-center py-8">보유 중인 주식이 없습니다.</p>`;
      } else {
        holdingsList.innerHTML = holdingEntries.map(([id, h]) => {
          const s = getStock(id);
          if (!s) return '';
          const val = s.price * h.qty;
          const pnl = (s.price - h.avgPrice) * h.qty;
          const pct = ((s.price - h.avgPrice) / h.avgPrice) * 100;
          const color = pnl > 0 ? 'text-red-400' : pnl < 0 ? 'text-blue-400' : 'text-gray-400';
          const dayDiff = s.price - s.prevPrice;
          const dayPct = s.prevPrice > 0 ? (dayDiff / s.prevPrice) * 100 : 0;
          const dayColor = dayDiff > 0 ? 'text-red-400' : dayDiff < 0 ? 'text-blue-400' : 'text-gray-400';
          return `
            <button data-stock-id="${s.id}" class="pf-holding-btn w-full text-left bg-bg/70 hover:bg-card border border-border rounded-lg p-2.5 flex items-center justify-between transition">
              <div>
                <div class="text-xs font-bold text-white">${s.name} <span class="text-gray-400 font-normal">${h.qty}주</span></div>
                <div class="text-[11px] text-gray-400 tabular-nums">평단 ${formatKRW(h.avgPrice)} · 현재 ${formatKRW(s.price)}</div>
              </div>
              <div class="text-right shrink-0">
                <div class="text-xs font-bold text-white tabular-nums">${formatKRW(val)}</div>
                <div class="text-[11px] font-semibold tabular-nums flex items-center justify-end gap-1.5">
                  <span class="${color}">내수익 ${pct >= 0 ? '+' : ''}${pct.toFixed(1)}%</span>
                  <span class="text-gray-600">|</span>
                  <span class="${dayColor}">이번달 ${dayPct >= 0 ? '+' : ''}${dayPct.toFixed(1)}%</span>
                </div>
              </div>
            </button>
          `;
        }).join('');
      }

      const oracleBox = document.getElementById('oracle-preview-box');
      const oracleBtn = document.getElementById('btn-use-oracle');
      const upcomingList = (Array.isArray(state.upcomingEvents) && state.upcomingEvents.length > 0)
        ? state.upcomingEvents
        : (state.upcomingEvent ? [state.upcomingEvent] : []);
      if (state.oracleRevealed && upcomingList.length > 0) {
        const activeUps = upcomingList.filter(u => u && u.kind !== 'NONE' && u.ev);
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
        const timingHtml = timingLines.length > 0
          ? `<div class="mt-2 pt-1.5 border-t border-purple-500/20 text-[11px] text-purple-200 space-y-0.5">
              <div class="font-semibold text-purple-300">⏳ 현재 추세 꼭지·바닥 타이밍</div>
              ${timingLines.slice(0, 3).map(t => `<div>• ${t}</div>`).join('')}
            </div>`
          : '';

        const saveNoteBtnHtml = `<button class="save-oracle-note-btn mt-2 px-2 py-1 rounded bg-purple-600/80 hover:bg-purple-500 text-white text-[11px] font-semibold transition">📌 노트에 저장</button>`;
        if (activeUps.length === 0) {
          const up0 = upcomingList[0];
          oracleBox.innerHTML = `<div class="text-purple-200 font-semibold">다음 달(${state.day + 1}개월차) 예고: 특이 공시 없음</div><div class="text-gray-400 mt-0.5">${up0?.hintText || '시장 전반이 큰 이벤트 없이 펀더멘털 및 업황 웨이브에 따라 움직입니다.'}</div>${timingHtml}<div>${saveNoteBtnHtml}</div>`;
        } else {
          const eventsHtml = activeUps.map((up, idx) => {
            let durationHint = '';
            if (up.durationDays && up.durationDays > 0 && up.ev) {
              const isUpTrend = up.kind === 'MEGA' ? up.ev.megaMult >= 1 : (up.ev.delta || 0) >= 0;
              const endDay = state.day + 1 + up.durationDays;
              durationHint = `발동 후 ${up.durationDays}개월간 지속 → ${endDay}개월차 ${isUpTrend ? '🔺고점' : '🔻저점'} 예상`;
            }
            const linkHtml = up.ev.stockId
              ? `<button data-oracle-stock="${up.ev.stockId}" class="oracle-jump-btn text-[11px] text-indigo-300 hover:text-indigo-200 underline">👉 ${escapeHtml(up.targetName || '해당 종목')} 바로 보기</button>`
              : '';
            return `
              <div class="${idx > 0 ? 'pt-2 mt-2 border-t border-purple-500/25' : ''}">
                <div class="flex items-center justify-between text-[11px] mb-0.5 gap-1 flex-wrap">
                  <span class="px-1.5 py-0.5 rounded bg-purple-600/40 text-purple-200 font-bold">${state.day + 1}개월차 예지 #${idx + 1}</span>
                  <span class="text-amber-300 font-bold">${escapeHtml(up.hintText || '')}</span>
                </div>
                <div class="font-bold text-white leading-snug">${escapeHtml(up.ev.title)}</div>
                <div class="text-gray-300 mt-0.5">${escapeHtml(up.ev.desc)}</div>
                ${durationHint ? `<div class="text-[11px] text-emerald-300 mt-0.5">⏱️ ${durationHint}</div>` : ''}
                ${linkHtml ? `<div class="mt-1">${linkHtml}</div>` : ''}
              </div>
            `;
          }).join('');
          oracleBox.innerHTML = `
            <div class="text-[11px] font-bold text-purple-200 mb-1.5">🔮 ${state.day + 1}개월차 복수 공시 예지 (총 ${activeUps.length}건)</div>
            ${eventsHtml}
            ${timingHtml}
            <div>${saveNoteBtnHtml}</div>
          `;
        }
        oracleBtn.textContent = '다음 달 공시 열람 완료';
        oracleBtn.disabled = true;
        oracleBtn.classList.add('opacity-50', 'cursor-not-allowed');
      } else {
        oracleBox.innerHTML = `예지권을 사용하면 <strong>${state.day + 1}개월차</strong>에 나올 공시 내용과 예상 등락 폭을 미리 확인할 수 있습니다.`;
        oracleBtn.textContent = `예지권 1개 사용 (보유 ${state.oracleTokens})`;
        oracleBtn.disabled = false;
        oracleBtn.classList.remove('opacity-50', 'cursor-not-allowed');
      }

      const radarBox = document.getElementById('mega-radar-box');
      const radarBtn = document.getElementById('btn-mega-radar');
      if (state.megaRadarResult && state.megaRadarResult.targetDay > state.day) {
        const rd = state.megaRadarResult;
        const dLeft = rd.targetDay - state.day;
        const dBadge = dLeft === 0 ? '⚡ 이번 달 발동!' : `${dLeft}개월 뒤 (${rd.targetDay}개월차)`;
        const jumpHtml = rd.plan.ev.stockId
          ? `<button data-oracle-stock="${rd.plan.ev.stockId}" class="oracle-jump-btn text-[11px] text-amber-300 hover:text-amber-200 underline">👉 ${rd.plan.targetName} 종목 바로 보기</button>`
          : '';
        radarBox.classList.remove('hidden');
        radarBox.innerHTML = `
          <div class="flex items-center justify-between text-[11px]">
            <span class="px-1.5 py-0.5 rounded bg-amber-600/40 text-amber-200 font-bold">📡 메가 레이더 포착 · ${dBadge}</span>
            <span class="text-emerald-300 font-bold">${rd.plan.hintText}</span>
          </div>
          <div class="font-bold text-white leading-snug">${rd.plan.ev.title}</div>
          <div class="text-gray-300">${rd.plan.ev.desc}</div>
          ${jumpHtml ? `<div>${jumpHtml}</div>` : ''}
        `;
      } else {
        radarBox.classList.add('hidden');
        radarBox.innerHTML = '';
      }
      if (radarBtn) {
        const hasPendingRadar = !!(state.megaRadarResult && state.megaRadarResult.targetDay > state.day);
        radarBtn.disabled = hasPendingRadar;
        radarBtn.classList.toggle('opacity-50', hasPendingRadar);
        radarBtn.classList.toggle('cursor-not-allowed', hasPendingRadar);
        radarBtn.textContent = hasPendingRadar
          ? `📡 포착됨 (${state.megaRadarResult.targetDay}개월차)`
          : `📡 메가 레이더 (4개)`;
      }

      document.getElementById('notes-badge').textContent = state.oracleNotes.length;
      document.getElementById('oracle-notes-count').textContent = `${state.oracleNotes.length} / 30`;
      const notesListEl = document.getElementById('oracle-notes-list');
      if (state.oracleNotes.length === 0) {
        notesListEl.innerHTML = '<p class="text-xs text-gray-500 text-center py-8">저장된 예언이 없습니다.<br/>뉴스 탭에서 예지권을 사용한 뒤 [📌 노트에 저장]을 눌러보세요. (최신 30개 보관)</p>';
      } else {
        notesListEl.innerHTML = state.oracleNotes.map(n => `
          <div class="p-3 rounded-lg border border-purple-500/30 bg-bg/70 space-y-1.5">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-1.5 flex-wrap">
                <span class="px-1.5 py-0.5 rounded bg-purple-600/40 text-purple-200 text-[10px] font-bold">${Number(n.recordedDay) || 1}개월차 기록 → ${Number(n.targetDay) || 1}개월차</span>
                ${n.hintText ? `<span class="text-[10px] font-bold text-amber-300">${escapeHtml(n.hintText)}</span>` : ''}
              </div>
              <button data-note-id="${escapeHtml(n.id)}" class="delete-oracle-note-btn px-1.5 py-0.5 rounded bg-card hover:bg-red-950/60 border border-border hover:border-red-500/40 text-[10px] text-gray-400 hover:text-red-300" title="예언 삭제">✕</button>
            </div>
            <div class="text-xs font-bold text-white leading-snug">${escapeHtml(n.title)}</div>
            ${n.desc ? `<div class="text-[11px] text-gray-300 leading-relaxed">${escapeHtml(n.desc)}</div>` : ''}
            ${n.durationHint ? `<div class="text-[11px] text-emerald-300">⏱️ ${escapeHtml(n.durationHint)}</div>` : ''}
            ${n.timingLines && n.timingLines.length > 0 ? `<div class="pt-1 border-t border-purple-500/20 text-[10px] text-purple-200 space-y-0.5">${n.timingLines.map(t => `<div>• ${escapeHtml(t)}</div>`).join('')}</div>` : ''}
            ${n.stockId ? `<button data-note-stock="${escapeHtml(n.stockId)}" class="note-jump-stock-btn text-[11px] text-indigo-300 hover:text-indigo-200 underline">👉 ${escapeHtml(n.targetName || '해당 종목')} 바로 보기</button>` : ''}
          </div>
        `).join('');
      }

      document.getElementById('news-badge').textContent = state.news.length;
      const filteredNews = state.newsFilter === 'SPECIAL'
        ? state.news.filter(n => n.isMega || n.isStory)
        : state.news;
      const pageSize = 10;
      const totalPages = Math.max(1, Math.ceil(filteredNews.length / pageSize));
      state.newsPage = Math.min(Math.max(1, state.newsPage), totalPages);
      const startIdx = (state.newsPage - 1) * pageSize;
      const pageItems = filteredNews.slice(startIdx, startIdx + pageSize);

      document.getElementById('news-page-label').textContent = `${state.newsPage}/${totalPages}`;
      document.getElementById('news-prev-page').disabled = state.newsPage <= 1;
      document.getElementById('news-next-page').disabled = state.newsPage >= totalPages;

      if (pageItems.length === 0) {
        document.getElementById('news-feed-list').innerHTML = `<p class="text-xs text-gray-500 text-center py-8">해당 조건의 공시가 아직 없습니다.</p>`;
      } else {
        document.getElementById('news-feed-list').innerHTML = pageItems.map(n => {
          const newsIdx = state.news.indexOf(n);
          const badgeStyle = n.isMega
            ? 'bg-red-500/25 text-red-300 border border-red-500/50'
            : n.isStory
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
              : 'bg-indigo-500/20 text-indigo-300';
          const borderStyle = n.isMega ? 'border-red-500/40' : (n.isStory ? 'border-amber-500/30' : 'border-border');
          const clickable = n.stockId
            ? `data-news-stock="${escapeHtml(n.stockId)}" class="news-stock-card cursor-pointer hover:border-indigo-500/60 transition bg-bg/70 border ${borderStyle} rounded-lg p-3 space-y-1"`
            : `class="bg-bg/70 border ${borderStyle} rounded-lg p-3 space-y-1"`;
          return `
          <div ${clickable}>
            <div class="flex items-center justify-between gap-2 text-[11px]">
              <span class="px-1.5 py-0.5 rounded font-semibold ${badgeStyle}">${escapeHtml(n.tag)}</span>
              <div class="flex items-center gap-1.5">
                <span class="text-gray-500 tabular-nums">${Number(n.day) || 1}개월차 · ${escapeHtml(n.dateStr)}</span>
                <button data-news-idx="${newsIdx}" class="delete-news-btn px-1.5 py-0.5 rounded bg-card hover:bg-red-950/60 border border-border hover:border-red-500/40 text-[10px] text-gray-400 hover:text-red-300 transition" title="공시 삭제">✕</button>
              </div>
            </div>
            <h4 class="text-xs sm:text-sm font-bold text-white leading-snug">${escapeHtml(n.title)}</h4>
            <p class="text-xs text-gray-400 leading-relaxed">${escapeHtml(n.desc)}</p>
            ${n.stockId ? '<div class="text-[10px] text-indigo-400 pt-0.5">클릭해서 해당 종목 보기 →</div>' : ''}
          </div>
        `;
        }).join('');
      }

      document.getElementById('orders-badge').textContent = state.limitOrders.length;
      const ordList = document.getElementById('open-orders-list');
      if (state.limitOrders.length === 0) {
        ordList.innerHTML = `<p class="text-xs text-gray-500 text-center py-8">대기 중인 지정가 예약 주문이 없습니다.</p>`;
      } else {
        ordList.innerHTML = state.limitOrders.map(ord => {
          const s = getStock(ord.stockId);
          if (!s) return '';
          return `
            <div class="bg-bg/70 border border-border rounded-lg p-2.5 flex items-center justify-between gap-2">
              <div>
                <div class="flex items-center gap-1.5">
                  <span class="px-1.5 py-0.5 rounded text-[10px] font-bold ${ord.side === 'BUY' ? 'bg-red-500/20 text-red-300' : 'bg-blue-500/20 text-blue-300'}">${ord.side === 'BUY' ? '매수예약' : '매도예약'}</span>
                  <span class="text-xs font-bold text-white">${escapeHtml(s.name)}</span>
                </div>
                <div class="text-[11px] text-gray-400 mt-1 tabular-nums">목표가 ${formatKRW(ord.targetPrice)} · ${ord.qty}주</div>
              </div>
              <button data-cancel-order="${ord.id}" class="cancel-order-btn px-2 py-1 rounded bg-card hover:bg-red-950/60 border border-border text-[11px] text-gray-300 hover:text-red-300 transition">취소</button>
            </div>
          `;
        }).join('');
      }
    }

