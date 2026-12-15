    // ==========================================
    // 5. Simulation Engine (Advance Month)
    // ==========================================
    function calcEffectiveDeltaPreview(rawDelta, sector) {
      if (!Number.isFinite(rawDelta)) return 0;
      const isHyperSector = (sector === 'INTERSTELLAR' || sector === 'SUBSPACE_TRADE');
      const isCheatSector = (sector === 'METAPHYSICS' || sector === 'DATING_2D');
      if (isHyperSector) {
        const scaled = rawDelta >= 0 ? rawDelta * 5.2 : rawDelta * 0.65;
        return Math.max(-0.295, Math.min(1.50, scaled));
      }
      if (isCheatSector) {
        const scaled = rawDelta >= 0 ? rawDelta * 2.0 : rawDelta * 0.58;
        return Math.max(-0.295, Math.min(0.59, scaled));
      }
      return Math.max(-0.295, Math.min(0.295, rawDelta));
    }

    function rollSingleNaturalEvent(targetDay) {
      const roll = Math.random();
      if (roll < 0.12) {
        const ev = generateMegaEvent();
        const tName = ev.megaScope === 'MARKET'
          ? '전체 시장'
          : ev.megaScope === 'SECTOR'
            ? SECTORS[ev.sector].name
            : (getStock(ev.stockId)?.name || '해당 종목');
        return {
          kind: 'MEGA',
          ev,
          durationDays: ev.duration,
          targetName: tName,
          hintText: ev.megaMult >= 1
            ? `예상 등락: 💥 +${ev.megaMult.toLocaleString()}배 폭등 (여진 ${ev.duration}개월)`
            : `예상 등락: 💣 -${Math.round((1 - ev.megaMult) * 100)}% 폭락 (여진 ${ev.duration}개월)`
        };
      } else if (roll < 0.25) {
        const busyIds = new Set(state.activeStories.map(st => st.stockId));
        const candidates = state.stocks.filter(s => !busyIds.has(s.id));
        if (candidates.length > 0) {
          const arcRoll = Math.random();
          let arcKey = 'MA_CONFLICT';
          let stock = null;
          if (arcRoll < 0.22) {
            const pool = candidates.filter(s => s.sector === 'METAPHYSICS');
            if (pool.length) { arcKey = 'METAPHYSICS_ARC'; stock = pick(pool); }
          } else if (arcRoll < 0.42) {
            const pool = candidates.filter(s => s.sector === 'DATING_2D');
            if (pool.length) { arcKey = 'DATING_2D_ARC'; stock = pick(pool); }
          } else if (arcRoll < 0.65) {
            const pool = candidates.filter(s => s.sector === 'BIO');
            if (pool.length) { arcKey = 'BIO_DRUG'; stock = pick(pool); }
          } else if (arcRoll < 0.85) {
            const pool = candidates.filter(s => ['IT', 'AI', 'AUTO', 'CHEM', 'STEEL', 'INFRA', 'INTERSTELLAR', 'SUBSPACE_TRADE'].includes(s.sector));
            if (pool.length) { arcKey = 'BIG_DEAL'; stock = pick(pool); }
          }
          if (!stock) stock = pick(candidates);
          const draftStory = {
            id: 'story_' + targetDay + '_' + Math.floor(Math.random() * 1000),
            arcKey,
            stockId: stock.id,
            stage: 0,
            nextTriggerDay: targetDay + randInt(4, 8),
            dealScale: pick(['2조 8,000억 원', '4조 2,000억 원', '7조 5,000억 원'])
          };
          const ev = resolveStoryStage(draftStory, stock);
          const dur = draftStory.nextTriggerDay - targetDay;
          const effNew = calcEffectiveDeltaPreview(ev.delta, stock.sector);
          return {
            kind: 'NEW_STORY',
            draftStory,
            ev,
            durationDays: dur,
            targetName: stock.name,
            hintText: `예상 등락: 연쇄 1단계 ${effNew >= 0 ? '+' : ''}${Math.round(effNew * 100)}% (${dur}개월 뒤 2단계)`
          };
        }
      } else if (roll < 0.37) {
        const ev = generateMarketWideNews();
        return {
          kind: 'MARKET_WIDE',
          ev,
          durationDays: ev.duration,
          targetName: '전체 시장',
          hintText: `예상 등락: 전 시장 ${ev.delta >= 0 ? '+' : ''}${(ev.delta * 100).toFixed(1)}% (${ev.duration}개월 지속)`
        };
      } else if (roll < 0.48) {
        const ev = generateSlotMacroNews();
        return {
          kind: 'MACRO',
          ev,
          durationDays: randInt(2, 4),
          targetName: '거시경제·금리·환율',
          hintText: ev.rateDelta
            ? `예상 영향: 기준금리 ${ev.rateDelta > 0 ? '+' : ''}${ev.rateDelta}%p 변동`
            : `예상 영향: 원/달러 환율 ${ev.fxDelta > 0 ? '+' : ''}${ev.fxDelta}원 변동`
        };
      } else if (roll < 0.59) {
        const ev = generateCrossSectorMacroNews();
        return {
          kind: 'CROSS',
          ev,
          durationDays: randInt(2, 5),
          targetName: '복합 섹터 연쇄',
          hintText: `예상 영향: ${ev.desc}`
        };
      } else if (roll < 0.72) {
        const ev = generateSlotSectorNews();
        const effSec = calcEffectiveDeltaPreview(ev.delta, ev.sector);
        return {
          kind: 'SECTOR',
          ev,
          durationDays: ev.duration,
          targetName: SECTORS[ev.sector].name,
          hintText: `예상 등락: 섹터 ${effSec >= 0 ? '+' : ''}${(effSec * 100).toFixed(1)}% (${ev.duration}개월 지속)`
        };
      } else if (roll < 0.81) {
        const ev = generateSlotAgriNews();
        const s = getStock(ev.stockId);
        const effAg = calcEffectiveDeltaPreview(ev.delta, s ? s.sector : null);
        return {
          kind: 'IND',
          ev,
          durationDays: ev.duration,
          targetName: s ? s.name : '농산물',
          hintText: `예상 등락: ${effAg >= 0 ? '+' : ''}${(effAg * 100).toFixed(1)}% (${ev.duration}개월 지속)`
        };
      } else if (roll < 0.89) {
        const ev = generateSlotRealEstateNews();
        const land = state.realEstate.find(l => l.id === ev.landId);
        return {
          kind: 'REALESTATE',
          ev,
          durationDays: 1,
          targetName: land ? `${land.country} ${land.city}` : 'G20 토지',
          hintText: `예상 등락: ${ev.delta >= 0 ? '+' : ''}${(ev.delta * 100).toFixed(1)}% 내외`
        };
      }
      const ev = generateSlotIndividualNews();
      const s = getStock(ev.stockId);
      const effInd = calcEffectiveDeltaPreview(ev.delta, s ? s.sector : null);
      return {
        kind: 'IND',
        ev,
        durationDays: ev.duration,
        targetName: s ? s.name : '개별 종목',
        hintText: `예상 등락: ${effInd >= 0 ? '+' : ''}${(effInd * 100).toFixed(1)}% (${ev.duration}개월 지속)`
      };
    }

    function prepareNextDayEvents(targetDay) {
      const plans = [];
      if (state.futureEventQueue && state.futureEventQueue[targetDay]) {
        const locked = state.futureEventQueue[targetDay];
        delete state.futureEventQueue[targetDay];
        if (Array.isArray(locked)) plans.push(...locked);
        else plans.push(locked);
      }

      const dueIdx = state.activeStories.findIndex(st => st.nextTriggerDay <= targetDay);
      if (dueIdx !== -1) {
        const story = state.activeStories[dueIdx];
        const previewStage = story.stage + 1;
        const fakeStory = { ...story, stage: previewStage };
        const ev = resolveStoryStage(fakeStory);
        const s = getStock(story.stockId);
        const dur = randInt(3, 6);
        const effDelta = ev ? calcEffectiveDeltaPreview(ev.delta, s ? s.sector : null) : -0.1;
        plans.push({
          kind: 'DUE_STORY',
          dueIdx,
          storyId: story.id,
          resolvedTerminated: !!fakeStory.terminated,
          nextTriggerDay: targetDay + randInt(4, 8),
          ev,
          durationDays: dur,
          targetName: s ? s.name : '해당 종목',
          hintText: effDelta >= 0
            ? `예상 등락: +${Math.round(effDelta * 100)}% 내외 (후속 ${dur}개월 여진)`
            : `예상 등락: ${Math.round(effDelta * 100)}% 내외 (후속 ${dur}개월 약세)`
        });
      }

      const isMarketLevel = (p) => p && (p.kind === 'MARKET_WIDE' || (p.kind === 'MEGA' && p.ev && p.ev.megaScope === 'MARKET'));
      const getPlanSign = (p) => {
        if (!p || !p.ev) return 0;
        if (p.kind === 'MEGA') return (p.ev.megaMult >= 1) ? 1 : -1;
        if (typeof p.ev.delta === 'number') return p.ev.delta >= 0 ? 1 : -1;
        return 0;
      };
      let hasMarketEvt = plans.some(isMarketLevel);
      const stockSigns = new Map();
      const sectorSigns = new Map();
      for (const p of plans) {
        if (p?.ev?.stockId) stockSigns.set(p.ev.stockId, getPlanSign(p));
        if ((p?.kind === 'SECTOR' || (p?.kind === 'MEGA' && p?.ev?.megaScope === 'SECTOR')) && p?.ev?.sector) {
          sectorSigns.set(p.ev.sector, getPlanSign(p));
        }
      }

      if (Math.random() >= 0.22) {
        const natCount = Math.random() < 0.45 ? 1 : (Math.random() < 0.72 ? 2 : 3);
        for (let k = 0; k < natCount; k++) {
          let chosen = null;
          for (let attempt = 0; attempt < 5; attempt++) {
            const item = rollSingleNaturalEvent(targetDay);
            if (!item || item.kind === 'NONE') continue;
            if (isMarketLevel(item) && hasMarketEvt) continue;
            const sg = getPlanSign(item);
            if (item.ev?.stockId && stockSigns.has(item.ev.stockId)) continue;
            if ((item.kind === 'SECTOR' || (item.kind === 'MEGA' && item.ev?.megaScope === 'SECTOR')) && item.ev?.sector) {
              const prevSecSg = sectorSigns.get(item.ev.sector);
              if (prevSecSg && prevSecSg !== sg) continue;
            }
            chosen = item;
            break;
          }
          if (chosen) {
            plans.push(chosen);
            if (isMarketLevel(chosen)) hasMarketEvt = true;
            if (chosen.ev?.stockId) stockSigns.set(chosen.ev.stockId, getPlanSign(chosen));
            if ((chosen.kind === 'SECTOR' || (chosen.kind === 'MEGA' && chosen.ev?.megaScope === 'SECTOR')) && chosen.ev?.sector) {
              sectorSigns.set(chosen.ev.sector, getPlanSign(chosen));
            }
          }
        }
      }
      return plans;
    }

    function prepareNextDayEvent(targetDay) {
      const list = prepareNextDayEvents(targetDay);
      return list[0] || { kind: 'NONE', ev: null, durationDays: 0, targetName: '특이사항 없음', hintText: '다음 달은 별도 공시 없이 일반 장세가 예상됩니다.' };
    }

    function advanceDays(daysCount) {
      for (let step = 0; step < daysCount; step++) {
        state.prevNetWorth = calcNetWorth();
        const prevYear = state.date.getFullYear();
        state.day += 1;
        state.date = new Date(state.date.getFullYear(), state.date.getMonth() + 1, 1);
        if (state.date.getFullYear() > prevYear) {
          if (!state.flexStats) state.flexStats = { bioAge: 30, totalSpent: 0, counts: {} };
          state.flexStats.bioAge = (Number.isFinite(state.flexStats.bioAge) ? state.flexStats.bioAge : 30) + 1;
        }
        const dateStr = `${state.date.getFullYear()}.${String(state.date.getMonth() + 1).padStart(2, '0')}`;

        let macroBias = {};
        let rateDeltaToday = 0;
        const prevFx = state.macro.fx;
        let sectorDrifts = {};
        let specificDrifts = {};
        let megaMultipliers = {};
        let reShock = {};

        if (!Array.isArray(state.upcomingEvents)) {
          state.upcomingEvents = state.upcomingEvent && state.upcomingEvent.kind !== 'NONE'
            ? [state.upcomingEvent]
            : prepareNextDayEvents(state.day);
        }
        const plans = state.upcomingEvents;

        let marketWideImmediate = 0;
        let sectorMegaMults = {};
        let marketMegaMult = null;
        let anyEventTriggered = false;

        for (const plan of plans) {
          if (!plan || plan.kind === 'NONE' || !plan.ev) continue;
          const ev = plan.ev;
          if (ev.stockId && !getStock(ev.stockId)) continue;
          anyEventTriggered = true;
          if (plan.kind === 'DUE_STORY') {
            const idx = plan.storyId
              ? state.activeStories.findIndex(st => st.id === plan.storyId)
              : plan.dueIdx;
            const story = idx >= 0 ? state.activeStories[idx] : null;
            const liveEv = plan.ev;
            if (story && liveEv) {
              story.stage += 1;
              if (plan.resolvedTerminated) story.terminated = true;
              specificDrifts[liveEv.stockId] = (specificDrifts[liveEv.stockId] || 0) + liveEv.delta;
              state.stockMomentum[liveEv.stockId] = {
                drift: liveEv.delta >= 0 ? 0.015 : -0.013,
                daysLeft: plan.durationDays || randInt(3, 6)
              };
              state.news.unshift({
                day: state.day, dateStr, tag: liveEv.tag, isStory: true, stockId: liveEv.stockId,
                title: liveEv.title, desc: liveEv.desc
              });
              if (story.terminated || story.stage >= 2) {
                state.activeStories.splice(idx, 1);
              } else {
                story.nextTriggerDay = plan.nextTriggerDay || (state.day + randInt(4, 8));
              }
            }
          } else if (plan.kind === 'NEW_STORY') {
            state.activeStories.push(plan.draftStory);
            specificDrifts[ev.stockId] = (specificDrifts[ev.stockId] || 0) + ev.delta;
            state.stockMomentum[ev.stockId] = {
              drift: ev.delta >= 0 ? 0.012 : -0.010,
              daysLeft: plan.durationDays || 4
            };
            state.news.unshift({
              day: state.day, dateStr, tag: ev.tag, isStory: true, stockId: ev.stockId,
              title: ev.title, desc: ev.desc
            });
          } else if (plan.kind === 'MEGA') {
            if (ev.megaScope === 'MARKET') {
              marketMegaMult = (marketMegaMult || 1) * ev.megaMult;
              state.marketMomentum = {
                drift: ev.megaMult >= 1 ? 0.025 : -0.020,
                daysLeft: ev.duration || 3,
                label: ev.megaMult >= 1 ? '전시장 대호황' : '전시장 쇼크'
              };
            } else if (ev.megaScope === 'SECTOR') {
              sectorMegaMults[ev.sector] = (sectorMegaMults[ev.sector] || 1) * ev.megaMult;
              state.sectors[ev.sector].cycleScore = ev.megaMult >= 1 ? 0.85 : -0.85;
              state.sectors[ev.sector].cycle = ev.megaMult >= 1 ? 1 : -1;
              state.sectorCycleDays[ev.sector] = ev.duration || 4;
            } else {
              megaMultipliers[ev.stockId] = (megaMultipliers[ev.stockId] || 1) * ev.megaMult;
              state.stockMomentum[ev.stockId] = {
                drift: ev.megaMult >= 1 ? 0.022 : -0.018,
                daysLeft: ev.duration || 3
              };
            }
            state.news.unshift({
              day: state.day, dateStr, tag: ev.tag, isMega: true, stockId: ev.stockId || null,
              title: ev.title, desc: ev.desc
            });
            if (step === daysCount - 1) {
              showToast(`${ev.tag}: ${plan.targetName}`, ev.megaMult >= 1 ? 'buy' : 'warn');
            }
          } else if (plan.kind === 'MARKET_WIDE') {
            marketWideImmediate += ev.delta;
            state.marketMomentum = {
              drift: ev.drift,
              daysLeft: ev.duration || 4,
              label: ev.delta >= 0 ? '전체시장 강세' : '전체시장 약세'
            };
            state.news.unshift({ day: state.day, dateStr, tag: ev.tag, title: ev.title, desc: ev.desc });
          } else if (plan.kind === 'MACRO') {
            if (ev.rateDelta) {
              state.macro.rate = Math.max(0.5, Math.min(8.0, +(state.macro.rate + ev.rateDelta).toFixed(2)));
              rateDeltaToday = ev.rateDelta;
            }
            if (ev.fxDelta) state.macro.fx = Math.max(1100, Math.min(1650, Math.round(state.macro.fx + ev.fxDelta)));
            for (const [sk, sv] of Object.entries(ev.sectorBias || {})) macroBias[sk] = (macroBias[sk] || 0) + sv;
            state.news.unshift({ day: state.day, dateStr, tag: ev.tag, title: ev.title, desc: ev.desc });
          } else if (plan.kind === 'CROSS') {
            for (const [sk, sv] of Object.entries(ev.sectorBias || {})) macroBias[sk] = (macroBias[sk] || 0) + sv;
            state.news.unshift({ day: state.day, dateStr, tag: ev.tag, title: ev.title, desc: ev.desc });
          } else if (plan.kind === 'SECTOR') {
            sectorDrifts[ev.sector] = (sectorDrifts[ev.sector] || 0) + ev.delta;
            state.sectors[ev.sector].cycleScore = Math.max(-1, Math.min(1, (state.sectors[ev.sector].cycleScore || 0) + ev.cycleChange * 0.45));
            state.sectors[ev.sector].cycle = state.sectors[ev.sector].cycleScore >= 0.28 ? 1 : (state.sectors[ev.sector].cycleScore <= -0.28 ? -1 : 0);
            state.sectorCycleDays[ev.sector] = ev.duration || randInt(4, 8);
            state.news.unshift({ day: state.day, dateStr, tag: ev.tag, title: ev.title, desc: ev.desc });
          } else if (plan.kind === 'REALESTATE') {
            reShock[ev.landId] = ev.delta;
            if (ev.linkedStockId) {
              specificDrifts[ev.linkedStockId] = (specificDrifts[ev.linkedStockId] || 0) + ev.delta * 0.85;
            }
            state.news.unshift({ day: state.day, dateStr, tag: ev.tag, stockId: ev.linkedStockId || undefined, title: ev.title, desc: ev.desc });
          } else if (plan.kind === 'IND') {
            specificDrifts[ev.stockId] = (specificDrifts[ev.stockId] || 0) + ev.delta;
            state.stockMomentum[ev.stockId] = {
              drift: ev.delta >= 0 ? 0.014 : -0.012,
              daysLeft: ev.duration || randInt(3, 6)
            };
            state.news.unshift({ day: state.day, dateStr, tag: ev.tag, stockId: ev.stockId, title: ev.title, desc: ev.desc });
          }

        }
        if (anyEventTriggered && step === daysCount - 1) SoundFX.news();
        while (state.news.length > 30) state.news.pop();
        state.newsPage = 1;
        state.oracleRevealed = false;
        if (state.megaRadarResult && state.day >= state.megaRadarResult.targetDay) {
          state.megaRadarResult = null;
        }
        state.upcomingEvents = prepareNextDayEvents(state.day + 1);
        state.upcomingEvent = state.upcomingEvents[0] || { kind: 'NONE', ev: null, durationDays: 0, targetName: '특이사항 없음', hintText: '다음 달은 별도 공시 없이 일반 장세가 예상됩니다.' };

        for (const [secKey, secObj] of Object.entries(state.sectors)) {
          const speed = secObj.waveSpeed || 0.25;
          secObj.wavePhase = ((secObj.wavePhase || 0) + speed * (0.75 + Math.random() * 0.55)) % (Math.PI * 2);
          const waveTarget = Math.sin(secObj.wavePhase) * 0.65;
          const prevScore = Number.isFinite(secObj.cycleScore) ? secObj.cycleScore : (secObj.cycle || 0) * 0.45;
          const nextScore = Math.max(-1, Math.min(1, prevScore * 0.82 + waveTarget * 0.18 + (Math.random() - 0.5) * 0.12));
          secObj.cycleScore = +nextScore.toFixed(3);
          secObj.cycle = nextScore >= 0.28 ? 1 : (nextScore <= -0.28 ? -1 : 0);
        }

        let oracleGain = 0;
        if (hasShopItem('shop_tower')) oracleGain += 1;
        if (hasShopItem('shop_sat')) oracleGain += 2;
        if ((state.cosmicStage || 0) >= 7) oracleGain += 1;
        if ((state.gateStage || 0) >= 6) oracleGain += 1;
        if (oracleGain > 0) state.oracleTokens += oracleGain;

        if (hasShopItem('shop_cbank') && state.cash > 0) {
          const cbankInt = Math.round(state.cash * 0.025);
          state.cash = Math.min(1e250, state.cash + cbankInt);
        }
        if ((state.cosmicStage || 0) >= 12 && state.cash > 0) {
          state.cash = Math.min(1e250, state.cash + Math.round(state.cash * 0.005));
        }
        const cosmicInc = calcCosmicMonthlyIncome();
        const gateInc = calcGateMonthlyIncome();
        if (cosmicInc > 0 || gateInc > 0) {
          state.cash = Math.min(1e250, state.cash + cosmicInc + gateInc);
        }

        for (const n of state.oracleNotes) {
          if (n.targetDay === state.day && !n.notifiedTarget) {
            n.notifiedTarget = true;
            if (step === daysCount - 1 || daysCount === 1) {
              showToast(`🔔 [예언 적중월] ${n.title}`, 'info');
            }
          }
          if (n.peakDay && n.peakDay === state.day && !n.notifiedPeak) {
            n.notifiedPeak = true;
            if (step === daysCount - 1) {
              showToast(`⏰ [꼭지·바닥 정점월] ${n.targetName || n.title} 추세 정점 도달!`, 'warn');
            }
          }
        }

        state.macro.fx = Math.max(1100, Math.min(1650, Math.round(state.macro.fx + (Math.random() - 0.5) * 6)));

        const fxChangePct = prevFx > 0 ? (state.macro.fx - prevFx) / prevFx : 0;
        const wtiStock = getStock('cm3');
        const oilTrend = wtiStock && wtiStock.prevPrice > 0 ? (wtiStock.price - wtiStock.prevPrice) / wtiStock.prevPrice : 0;
        const evgStock = getStock('cm5');
        const evgTrend = evgStock && evgStock.prevPrice > 0 ? (evgStock.price - evgStock.prevPrice) / evgStock.prevPrice : 0;
        const orhStock = getStock('cm8');
        const orhTrend = orhStock && orhStock.prevPrice > 0 ? (orhStock.price - orhStock.prevPrice) / orhStock.prevPrice : 0;

        state.stocks.forEach(s => {
          s.prevPrice = s.price;
          const isCheatSector = (s.sector === 'METAPHYSICS' || s.sector === 'DATING_2D');
          const isHyperSector = (s.sector === 'INTERSTELLAR' || s.sector === 'SUBSPACE_TRADE');

          const cycleDrift = state.sectors[s.sector].cycle * (isHyperSector ? 0.009 : isCheatSector ? 0.0065 : 0.0035);
          const mom = state.stockMomentum[s.id];
          const momDrift = mom && mom.daysLeft > 0 ? mom.drift : 0;
          const mktMomDrift = state.marketMomentum && state.marketMomentum.daysLeft > 0 ? state.marketMomentum.drift : 0;
          const macroDrift = (macroBias[s.sector] || 0);
          const rateEffect = rateDeltaToday * (s.rateSens || 0) * 0.025;
          const fxEffect = fxChangePct * (s.fxSens || 0) * 0.6;
          const oilEffect = s.sector === 'ENERGY' ? oilTrend * 0.35 : (s.sector === 'INFRA' || s.sector === 'AUTO' ? -oilTrend * 0.15 : 0);
          const evgEffect = s.sector === 'METAPHYSICS' ? evgTrend * 0.45 : (s.sector === 'DATING_2D' ? evgTrend * 0.18 : 0);
          const orhEffect = (s.sector === 'INTERSTELLAR' || s.sector === 'SUBSPACE_TRADE') ? orhTrend * 0.40 : 0;
          const secDrift = sectorDrifts[s.sector] || 0;
          const indDrift = specificDrifts[s.id] || 0;
          const noiseCenter = isHyperSector ? 0.40 : (isCheatSector ? 0.43 : 0.50);
          const noise = (Math.random() - noiseCenter) * s.vol * 1.4;

          const hasDirectMega = Boolean(megaMultipliers[s.id] || sectorMegaMults[s.sector] || marketMegaMult);
          const directMult = (megaMultipliers[s.id] || 1) * (sectorMegaMults[s.sector] || 1) * (marketMegaMult || 1);
          let nextPrice;
          if (hasDirectMega) {
            nextPrice = roundAssetPrice(s.price * Math.max(0.001, directMult), s.price, isDelistableMarket(s.market) ? 1 : 10);
          } else {
            const ownerHeld = state.holdings[s.id]?.qty || 0;
            const ownerDrift = isMajorityOwner(s, ownerHeld) ? 0.003 : 0;
            const synergyDrift = Math.max(-0.004, Math.min(0.015, (s.synergyBonus || 0) * 0.015));
            const shopCarDrift = (hasShopItem('shop_car') && ownerHeld > 0) ? 0.001 : 0;
            const shopArkDrift = (hasShopItem('shop_ark') && (s.sector === 'INTERSTELLAR' || s.sector === 'SUBSPACE_TRADE')) ? 0.015 : 0;
            const cosmicSecDrift = ((state.cosmicStage || 0) > 0 && ['INTERSTELLAR', 'SUBSPACE_TRADE', 'AI', 'ENERGY'].includes(s.sector)) ? state.cosmicStage * 0.0015 : 0;
            const gateSecDrift = ((state.gateStage || 0) > 0 && ['BIO', 'METAPHYSICS', 'INFRA', 'STEEL'].includes(s.sector)) ? state.gateStage * 0.0012 : 0;
            const effectiveNoise = (marketWideImmediate !== 0 || indDrift !== 0 || secDrift !== 0) ? noise * 0.35 : noise;
            let pctChange = cycleDrift + momDrift + mktMomDrift + marketWideImmediate + macroDrift + rateEffect + fxEffect + oilEffect + evgEffect + orhEffect + secDrift + indDrift + ownerDrift + synergyDrift + shopCarDrift + shopArkDrift + cosmicSecDrift + gateSecDrift + effectiveNoise;
            if (isHyperSector) {
              pctChange = pctChange >= 0 ? pctChange * 5.2 : pctChange * 0.65;
            } else if (isCheatSector) {
              pctChange = pctChange >= 0 ? pctChange * 2.0 : pctChange * 0.58;
            } else if (pctChange > 0 && indDrift === 0) {
              const mktCap = (s.price || 0) * (s.totalShares || 0);
              if (mktCap >= 1e18) pctChange *= 0.45;
              else if (mktCap >= 1e16) pctChange *= 0.65;
              else if (mktCap >= 1e14) pctChange *= 0.82;
            }

            if (indDrift !== 0) {
              const combinedRaw = indDrift + secDrift * 0.70 + macroDrift * 0.70 + marketWideImmediate * 0.65;
              const targetEff = calcEffectiveDeltaPreview(combinedRaw, s.sector);
              if (targetEff > 0) pctChange = Math.max(pctChange, targetEff * (0.82 + Math.random() * 0.18));
              else if (targetEff < 0) pctChange = Math.min(pctChange, targetEff * (0.82 + Math.random() * 0.18));
            } else if (secDrift !== 0) {
              const targetEff = calcEffectiveDeltaPreview(secDrift, s.sector);
              if (targetEff > 0) pctChange = Math.max(pctChange, targetEff * (0.72 + Math.random() * 0.18));
              else pctChange = Math.min(pctChange, targetEff * (0.72 + Math.random() * 0.18));
            } else if (macroDrift !== 0) {
              const targetEff = calcEffectiveDeltaPreview(macroDrift, s.sector);
              if (targetEff > 0) pctChange = Math.max(pctChange, targetEff * 0.60);
              else pctChange = Math.min(pctChange, targetEff * 0.60);
            } else if (marketWideImmediate !== 0) {
              const targetEff = calcEffectiveDeltaPreview(marketWideImmediate, s.sector);
              if (targetEff > 0) pctChange = Math.max(pctChange, targetEff * 0.55);
              else pctChange = Math.min(pctChange, targetEff * 0.55);
            }

            if (isHyperSector) {
              pctChange = Math.max(-0.295, Math.min(1.50, pctChange));
            } else if (isCheatSector) {
              pctChange = Math.max(-0.295, Math.min(0.59, pctChange));
            } else {
              pctChange = Math.max(-0.295, Math.min(0.295, pctChange));
            }
            if (isDelistableMarket(s.market) && indDrift === 0 && s.price <= 15000 && Math.random() < (s.price <= 2000 ? 0.14 : 0.015)) {
              pctChange = -(0.50 + Math.random() * 0.30);
            }
            nextPrice = roundAssetPrice(s.price * (1 + pctChange), s.price, isDelistableMarket(s.market) ? 1 : 10);
            if (nextPrice === s.price && Math.abs(pctChange) >= 0.002) {
              const tick = s.price < 1000 ? 1 : (s.price < 10000 ? 10 : 100);
              nextPrice = Math.max(isDelistableMarket(s.market) ? 1 : 10, s.price + (pctChange > 0 ? tick : -tick));
            }
          }

          const SAFE_CAP = 1e250;
          if (s.totalShares > 0 && s.monthlyRev > 0) {
            const cycScore = state.sectors[s.sector]?.cycleScore || 0;
            const revGain = Math.round(s.monthlyRev * (1 + (s.synergyBonus || 0)) * (1 + cycScore * 0.15));
            s.corpCash = Math.min(SAFE_CAP, Math.max(0, (s.corpCash || 0) + revGain));
          }
          if (!Number.isFinite(nextPrice) || nextPrice >= SAFE_CAP) {
            nextPrice = Math.round(SAFE_CAP * (0.93 + Math.random() * 0.06));
          }
          s.flash = nextPrice > s.prevPrice ? 'up' : (nextPrice < s.prevPrice ? 'down' : null);
          s.price = nextPrice;
          s.history.push(nextPrice);
          if (s.history.length > 45) s.history.shift();

          if (s.price >= 1e12 && (!Number.isFinite(s.totalShares) || s.totalShares <= 1e236)) {
            const SPLIT_RATIO = 10000;
            s.price = Math.max(100, Math.round(s.price / SPLIT_RATIO));
            s.prevPrice = Math.max(100, Math.round(s.prevPrice / SPLIT_RATIO));
            s.history = s.history.map(v => Math.max(100, Math.round(v / SPLIT_RATIO)));
            if (Number.isFinite(s.totalShares)) s.totalShares = Math.min(SAFE_CAP, s.totalShares * SPLIT_RATIO);
            const h = state.holdings[s.id];
            if (h) {
              h.qty = Math.min(SAFE_CAP, Math.round(h.qty * SPLIT_RATIO));
              h.avgPrice = Math.max(1, Math.round(h.avgPrice / SPLIT_RATIO));
            }
            state.limitOrders.forEach(ord => {
              if (ord.stockId === s.id) {
                ord.targetPrice = Math.max(1, Math.round(ord.targetPrice / SPLIT_RATIO));
                ord.qty = Math.min(SAFE_CAP, Math.round(ord.qty * SPLIT_RATIO));
              }
            });
            state.positions.forEach(p => {
              if (p.stockId === s.id) {
                p.entryPrice = Math.max(1, p.entryPrice / SPLIT_RATIO);
                p.qty = p.qty * SPLIT_RATIO;
              }
            });
          }
        });

        // 2단계 상장폐지(상폐예고 -> 파산 확정) 및 기사회생 처리 (원자재/통화 제외)
        const delistIds = new Set();
        for (const s of state.stocks) {
          if (!isDelistableMarket(s.market)) continue;
          if (!s.delistWarning && s.price < 1500) {
            s.delistWarning = true;
            state.news.unshift({
              day: state.day,
              dateStr: formatDate(state.date),
              tag: '상폐예고',
              stockId: s.id,
              title: `⚠️ [상폐예고] ${s.name}, 주가 ${formatKRW(s.price)} 추락… 정리매매 1개월 돌입`,
              desc: '다음 달까지 2,200원 이상 회복하지 못하면 최종 상장폐지(파산) 처리됩니다.',
              isMega: true
            });
            if (step === daysCount - 1) showToast(`⚠️ [상폐예고] ${s.name} 정리매매 돌입!`, 'warn');
          } else if (s.delistWarning && s.price >= 2200) {
            s.delistWarning = false;
            state.news.unshift({
              day: state.day,
              dateStr: formatDate(state.date),
              tag: '기사회생',
              stockId: s.id,
              title: `✨ [상폐유예 해제] ${s.name}, ${formatKRW(s.price)} 회복으로 파산 위기 탈출`,
              desc: '주가가 2,200원 이상으로 반등하며 상장폐지 사유가 해소되었습니다.'
            });
          } else if (s.delistWarning && s.price < 2200) {
            delistIds.add(s.id);
          }
        }

        if (delistIds.size > 0) {
          const delistedList = state.stocks.filter(s => delistIds.has(s.id));
          for (const ds of delistedList) {
            if (state.holdings[ds.id]) delete state.holdings[ds.id];
            delete state.stockMomentum[ds.id];
            state.news.unshift({
              day: state.day,
              dateStr: formatDate(state.date),
              tag: '상장폐지',
              title: `💀 [상장폐지] ${ds.name}(${ds.ticker}) 최종 파산 확정`,
              desc: '정리매매 기간 내 회복에 실패해 상장 폐지되었으며, 롱 포지션은 전액 손실·숏 포지션은 최대 수익 정산됩니다.',
              isMega: true
            });
            if (step === daysCount - 1) showToast(`💀 [상장폐지] ${ds.name} 파산 확정`, 'warn');
          }
          state.limitOrders = state.limitOrders.filter(o => !delistIds.has(o.stockId));
          state.favorites = state.favorites.filter(fid => !delistIds.has(fid));
          state.activeStories = state.activeStories.filter(st => !delistIds.has(st.stockId));

          const nextPos = [];
          for (const p of state.positions) {
            if (!delistIds.has(p.stockId)) {
              nextPos.push(p);
              continue;
            }
            const ds = delistedList.find(x => x.id === p.stockId);
            if (p.side === 'SHORT') {
              const ret = Math.max(0, Math.round(p.margin + p.entryPrice * p.qty));
              state.cash = Math.min(1e250, state.cash + ret);
              if (step === daysCount - 1) showToast(`📉 [상폐 숏 익절] ${ds ? ds.name : ''} 최대 수익 +${formatKRW(ret)} 정산!`, 'buy');
            } else {
              if (step === daysCount - 1) showToast(`💥 [상폐 롱 청산] ${ds ? ds.name : ''} 파산으로 증거금 전액 손실`, 'warn');
            }
          }
          state.positions = nextPos;
          if (!Array.isArray(state.removedStockIds)) state.removedStockIds = [];
          delistIds.forEach(did => { if (!state.removedStockIds.includes(did)) state.removedStockIds.push(did); });
          state.stocks = state.stocks.filter(s => !delistIds.has(s.id));
          if (delistIds.has(state.selectedStockId) && state.stocks.length > 0) {
            state.selectedStockId = state.stocks[0].id;
          }
        }

        // 랜덤 신규 IPO 상장 (최대 300종목)
        if (state.stocks.length < MAX_STOCKS) {
          let ipoProb = state.stocks.length < 180 ? 0.35 : 0.15;
          if (state.macro.rate <= 2.75) ipoProb += 0.05;
          if (Math.random() < ipoProb) {
            const ipo = generateIpoStock();
            state.stocks.push(ipo);
            const initMom = (Math.random() < 0.62 ? 1 : -1) * (0.04 + Math.random() * 0.08);
            state.stockMomentum[ipo.id] = { drift: initMom, daysLeft: randInt(2, 4) };
            state.news.unshift({
              day: state.day,
              dateStr: formatDate(state.date),
              tag: '신규상장',
              stockId: ipo.id,
              title: `🔔 [신규상장 IPO] ${ipo.name}(${ipo.ticker}) ${MARKET_LABELS[ipo.market] || ipo.market} 입성!`,
              desc: `${SECTORS[ipo.sector]?.name || ipo.sector} 섹터 유망 기업으로 공모가 ${formatKRW(ipo.price)}에 거래를 시작합니다.`
            });
            if (step === daysCount - 1) showToast(`🔔 신규 상장: ${ipo.name} (${formatKRW(ipo.price)})`, 'info');
          }
        }

        if (state.marketMomentum) {
          if (state.marketMomentum.daysLeft > 1) {
            state.marketMomentum.daysLeft -= 1;
          } else {
            state.marketMomentum = null;
          }
        }
        for (const [secKey, days] of Object.entries(state.sectorCycleDays)) {
          if (days > 1) {
            state.sectorCycleDays[secKey] = days - 1;
          } else {
            delete state.sectorCycleDays[secKey];
            if (state.sectors[secKey]) state.sectors[secKey].cycle = 0;
          }
        }
        for (const [stId, mom] of Object.entries(state.stockMomentum)) {
          if (mom.daysLeft > 1) {
            mom.daysLeft -= 1;
          } else {
            delete state.stockMomentum[stId];
          }
        }

        let dailyRent = 0;
        state.realEstate.forEach(l => {
          l.prevPrice = l.price;
          const shock = reShock[l.id] || 0;
          let commodityLink = 0;
          if (l.category === 'MINE' && l.linkedStockId) {
            const linked = getStock(l.linkedStockId);
            if (linked && linked.prevPrice > 0) {
              commodityLink = ((linked.price - linked.prevPrice) / linked.prevPrice) * 0.55;
            }
          } else if (l.category === 'FARM') {
            const allocs = syncFarmAlloc(l);
            if (l.owned > 0) {
              let weightedPct = 0;
              for (const sl of allocs) {
                if (sl.units <= 0) continue;
                const linked = getStock(sl.stockId);
                if (linked && linked.prevPrice > 0) {
                  weightedPct += ((linked.price - linked.prevPrice) / linked.prevPrice) * (sl.units / l.owned);
                }
              }
              commodityLink = weightedPct * 0.40;
            } else if (l.cropStockId) {
              const linked = getStock(l.cropStockId);
              if (linked && linked.prevPrice > 0) {
                commodityLink = ((linked.price - linked.prevPrice) / linked.prevPrice) * 0.40;
              }
            }
            if (l.prepMonths > 0) l.prepMonths -= 1;
          }
          const rateEffect = l.category === 'CITY' ? (rateDeltaToday * -0.02) : 0;
          const noise = (shock !== 0 ? 0.35 : 1) * (Math.random() - 0.495) * l.vol;
          let reDelta = shock + commodityLink + rateEffect + noise;
          if (shock > 0) reDelta = Math.max(reDelta, shock * 0.80);
          else if (shock < 0) reDelta = Math.min(reDelta, shock * 0.80);
          if (reDelta > 0 && shock === 0 && l.price >= 1e14) reDelta *= 0.55;
          const rawRe = l.price * (1 + Math.max(-0.45, Math.min(0.85, reDelta)));
          const nextP = Number.isFinite(rawRe) ? Math.min(1e250, Math.max(1000000, Math.round(rawRe / 10000) * 10000)) : l.price;
          l.price = nextP;
          dailyRent += calcLandMonthlyIncome(l);
        });
        if (dailyRent > 0) {
          if (hasShopItem('shop_island')) dailyRent = Math.round(dailyRent * 1.25);
          if (hasShopItem('shop_planet')) dailyRent = Math.round(dailyRent * 2.0);
          state.cash += dailyRent;
          if (step === daysCount - 1) showToast(`🏙️ 부동산·빌딩·농장·광산 월 수입 +${formatKRW(dailyRent)} 입금`, 'info');
        }

        if (state.loan > 0) {
          const annualRate = (state.macro.rate + 1.5) * (hasShopItem('shop_jet') ? 0.5 : 1);
          const dailyInterest = Math.max(1, Math.round(state.loan * (annualRate / 100 / 12)));
          if (state.cash >= dailyInterest) {
            state.cash -= dailyInterest;
          } else {
            state.loan += dailyInterest;
          }
        }

        if (state.day % 3 === 0) {
          const divAmt = calcEstimatedWeeklyDividend();
          if (divAmt > 0) {
            state.cash += divAmt;
            if (step === daysCount - 1) showToast(`💰 [분기 배당금] 보유 현물 배당 +${formatKRW(divAmt)} 입금!`, 'buy');
          }
        }

        const liqFloor = hasShopItem('shop_sat') ? 0.05 : ((state.gateStage || 0) >= 10 ? 0.08 : 0.10);
        const survivingPos = [];
        for (const p of state.positions) {
          const s = getStock(p.stockId);
          if (!s) continue;
          const rawPnl = p.side === 'LONG' ? (s.price - p.entryPrice) * p.qty : (p.entryPrice - s.price) * p.qty;
          const pnl = Number.isFinite(rawPnl) ? rawPnl : 0;
          const roePct = p.margin > 0 ? (pnl / p.margin) * 100 : 0;
          if (p.margin + pnl <= p.margin * liqFloor) {
            showToast(`💥 강제청산(마진콜): ${s.name} ${p.side === 'LONG' ? '롱' : '숏'} ${p.leverage}x`, 'warn');
          } else if (p.tpPct && p.tpPct > 0 && roePct >= p.tpPct) {
            const ret = Math.max(0, Math.round(p.margin + pnl));
            state.cash += ret;
            SoundFX.sell();
            showToast(`🎯 자동 익절(TP +${p.tpPct}%): ${s.name} (+${formatKRW(pnl)})`, 'buy');
          } else if (p.slPct && p.slPct > 0 && roePct <= -p.slPct) {
            const ret = Math.max(0, Math.round(p.margin + pnl));
            state.cash += ret;
            SoundFX.sell();
            showToast(`🛡️ 자동 손절(SL -${p.slPct}%): ${s.name} (${formatKRW(pnl)})`, 'sell');
          } else {
            survivingPos.push(p);
          }
        }
        state.positions = survivingPos;

        processLimitOrders();
      }

      renderAll();
    }

    function processLimitOrders() {
      const remaining = [];
      for (const ord of state.limitOrders) {
        const s = getStock(ord.stockId);
        if (!s || !Number.isFinite(ord.qty) || ord.qty <= 0 || !Number.isFinite(ord.targetPrice) || ord.targetPrice <= 0) continue;
        if (ord.side === 'BUY' && s.price <= ord.targetPrice) {
          const cost = s.price * ord.qty;
          const held = state.holdings[s.id]?.qty || 0;
          if (s.totalShares > 0 && held + ord.qty > s.totalShares) {
            showToast(`예약 매수 취소: ${s.name} 잔여 유통주식 부족`, 'warn');
          } else if (state.cash >= cost && executeTrade(s.id, 'BUY', ord.qty, s.price, true)) {
            showToast(`예약 매수 체결: ${s.name} ${ord.qty}주 (${formatKRW(s.price)})`, 'buy');
          } else {
            remaining.push(ord);
          }
        } else if (ord.side === 'SELL' && s.price >= ord.targetPrice) {
          const held = state.holdings[s.id]?.qty || 0;
          if (held >= ord.qty && executeTrade(s.id, 'SELL', ord.qty, s.price, true)) {
            showToast(`예약 매도 체결: ${s.name} ${ord.qty}주 (${formatKRW(s.price)})`, 'sell');
          } else {
            remaining.push(ord);
          }
        } else {
          remaining.push(ord);
        }
      }
      state.limitOrders = remaining;
    }

    // ==========================================
    // 6. Trading Logic
    // ==========================================
    function executeTrade(stockId, side, qty, priceOverride = null, silent = false) {
      const s = getStock(stockId);
      const intQty = Math.floor(Number(qty));
      if (!s || !Number.isFinite(intQty) || intQty <= 0) {
        if (!silent) { SoundFX.error(); showToast('올바른 정수 수량을 입력하세요.', 'warn'); }
        return false;
      }

      const execPrice = priceOverride || s.price;

      if (side === 'BUY') {
        const prev = state.holdings[stockId] || { qty: 0, avgPrice: 0 };
        if (s.totalShares > 0) {
          const remainShares = Math.max(0, Math.floor(s.totalShares - prev.qty));
          if (intQty > remainShares) {
            if (!silent) {
              SoundFX.error();
              showToast(`총 발행주식수(${formatShares(s.totalShares)})를 초과해 매수할 수 없습니다. (추가 가능: ${remainShares.toLocaleString('ko-KR')}주)`, 'warn');
            }
            return false;
          }
        }
        const totalCost = Math.round(execPrice * intQty);
        if (state.cash < totalCost) {
          if (!silent) { SoundFX.error(); showToast('보유 현금이 부족합니다.', 'warn'); }
          return false;
        }
        state.cash = Math.round(state.cash - totalCost);
        const newQty = prev.qty + intQty;
        const newAvg = Math.round(((prev.qty * prev.avgPrice) + totalCost) / newQty);
        state.holdings[stockId] = { qty: newQty, avgPrice: newAvg };
        if (!silent) SoundFX.buy();
        if (!isMajorityOwner(s, prev.qty) && isMajorityOwner(s, newQty)) {
          showToast(`👑 [최대주주 등극!] ${s.name} 지분 ${getStakePct(s, newQty).toFixed(1)}% 확보! 배당 2배 & 경영 프리미엄 발동`, 'info');
        } else if (!silent) {
          showToast(`매수 완료: ${s.name} ${intQty}주 (${formatKRW(totalCost)})`, 'buy');
        }
      } else {
        const prev = state.holdings[stockId];
        if (!prev || prev.qty < intQty) {
          if (!silent) { SoundFX.error(); showToast('보유 수량이 부족합니다.', 'warn'); }
          return false;
        }
        const totalProceeds = Math.round(execPrice * intQty);
        state.cash = Math.round(state.cash + totalProceeds);
        prev.qty -= intQty;
        if (prev.qty <= 1e-9) delete state.holdings[stockId];
        if (!silent) {
          SoundFX.sell();
          showToast(`매도 완료: ${s.name} ${intQty}주 (${formatKRW(totalProceeds)})`, 'sell');
        }
      }

      if (!silent) renderAll();
      return true;
    }

    function placeLimitOrder(side) {
      const s = getStock(state.selectedStockId);
      const qty = parseInt(document.getElementById('input-qty').value, 10);
      const targetPrice = parseInt(document.getElementById('input-limit-price').value, 10);

      if (!s || !qty || qty <= 0 || !targetPrice || targetPrice <= 0) {
        SoundFX.error();
        showToast('목표가와 수량을 올바르게 입력하세요.', 'warn');
        return;
      }

      if (side === 'BUY' && s.delistWarning) {
        SoundFX.error();
        showToast('상폐 예고(정리매매) 종목은 신규 지정가 매수 예약이 제한됩니다.', 'warn');
        return;
      }
      if (side === 'BUY' && s.totalShares > 0) {
        const remainShares = Math.max(0, Math.floor(s.totalShares - (state.holdings[s.id]?.qty || 0)));
        if (qty > remainShares) {
          SoundFX.error();
          showToast(`총 발행주식수(${formatShares(s.totalShares)})를 초과하는 예약 매수는 불가합니다.`, 'warn');
          return;
        }
      }
      if (side === 'BUY' && state.cash < targetPrice * qty) {
        SoundFX.error();
        showToast('예약 매수 금액보다 현금이 부족합니다.', 'warn');
        return;
      }
      if (side === 'SELL' && (state.holdings[s.id]?.qty || 0) < qty) {
        SoundFX.error();
        showToast('보유 수량보다 많은 예약 매도는 불가합니다.', 'warn');
        return;
      }

      state.limitOrders.push({
        id: 'ord_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
        stockId: s.id,
        side,
        targetPrice,
        qty,
        createdDay: state.day
      });
      SoundFX.buy();
      showToast(`지정가 ${side === 'BUY' ? '매수' : '매도'} 예약 등록 (${s.name} ${qty}주 · 체결 시점 잔고 기준)`, 'info');
      renderAll();
    }



    function executeCorpDividend(stockId) {
      const s = getStock(stockId);
      const heldQty = state.holdings[stockId]?.qty || 0;
      if (!s || !isMajorityOwner(s, heldQty)) return false;
      const payout = Math.floor((s.corpCash || 0) * 0.5);
      if (payout <= 0) {
        SoundFX.error();
        showToast('기업 계좌 잔액이 부족합니다.', 'warn');
        return false;
      }
      s.corpCash -= payout;
      state.cash = Math.min(1e250, state.cash + payout);
      SoundFX.buy();
      showToast(`💰 [${s.name}] 특별 배당 ${formatKRW(payout)} 수령!`, 'buy');
      renderAll();
      return true;
    }

    function executeCorpBuyback(stockId) {
      const s = getStock(stockId);
      const heldQty = state.holdings[stockId]?.qty || 0;
      if (!s || !isMajorityOwner(s, heldQty)) return false;
      const budget = Math.floor((s.corpCash || 0) * 0.4);
      const minFloor = Math.max(1000000, heldQty);
      const floatShares = Math.max(0, s.totalShares - minFloor);
      if (budget < s.price * 100 || floatShares < 1000) {
        SoundFX.error();
        showToast('소각 가능한 유통 주식 또는 기업 자금이 부족합니다.', 'warn');
        return false;
      }
      const burnShares = Math.min(floatShares, Math.floor(s.totalShares * 0.12), Math.max(1000, Math.floor(budget / s.price)));
      const actualCost = Math.min(budget, burnShares * s.price);
      s.corpCash -= actualCost;
      s.totalShares = Math.max(minFloor, s.totalShares - burnShares);
      const boost = 1.08 + Math.random() * 0.07;
      s.prevPrice = s.price;
      s.price = roundAssetPrice(s.price * boost, s.price, isDelistableMarket(s.market) ? 1 : 10);
      s.history.push(s.price);
      if (s.history.length > 45) s.history.shift();
      s.flash = 'up';
      SoundFX.buy();
      showToast(`🔥 [${s.name}] 자사주 ${formatShares(burnShares)} 소각! 주가 급등`, 'buy');
      renderAll();
      return true;
    }

    function executeCorpMA(acquirerId, targetId) {
      const acq = getStock(acquirerId);
      const tgt = getStock(targetId);
      const heldQty = state.holdings[acquirerId]?.qty || 0;
      if (!acq || !tgt || acq.id === tgt.id || !isMajorityOwner(acq, heldQty)) return false;
      if (!tgt.totalShares || !isDelistableMarket(tgt.market)) {
        SoundFX.error();
        showToast('인수할 수 없는 대상입니다.', 'warn');
        return false;
      }
      const tgtHeldQty = state.holdings[tgt.id]?.qty || 0;
      const extShares = Math.max(0, tgt.totalShares - tgtHeldQty);
      const rawMaCost = tgt.price * extShares * 1.1;
      const maCost = Number.isFinite(rawMaCost) ? Math.min(1e250, Math.round(rawMaCost)) : 1e250;
      const corpUsed = Math.min(acq.corpCash || 0, maCost);
      const personalNeed = maCost - corpUsed;
      if (state.cash < personalNeed) {
        SoundFX.error();
        showToast(`M&A 자금 부족! (총 ${formatKRW(maCost)} 중 개인 보충 ${formatKRW(personalNeed)} 필요)`, 'warn');
        return false;
      }
      acq.corpCash = Math.min(1e250, (acq.corpCash || 0) - corpUsed + (tgt.corpCash || 0));
      state.cash = Math.round(state.cash - personalNeed);

      let synPct = 0.05;
      let synLabel = '사업 다각화 시너지 (+5%)';
      if (tgt.delistWarning) {
        synPct = -0.05;
        synLabel = '부실 기업 인수 부담 (-5%)';
      } else if (acq.sector === tgt.sector) {
        synPct = 0.18;
        synLabel = '동종 수평 통합 시너지 (+18%)';
      } else if (MA_SYNERGY_PAIRS.has(`${acq.sector}|${tgt.sector}`)) {
        synPct = 0.25;
        synLabel = '핵심 수직 계열화 대시너지 (+25%)';
      }

      acq.synergyBonus = Math.max(-0.3, (acq.synergyBonus || 0) + synPct);
      acq.monthlyRev = Math.min(1e250, Math.round((acq.monthlyRev || 0) + (tgt.monthlyRev || 0) * (1 + synPct)));
      acq.mergedCount = (acq.mergedCount || 0) + 1;
      const acqBoost = synPct >= 0.18 ? 1.18 : (synPct > 0 ? 1.08 : 0.96);
      acq.prevPrice = acq.price;
      acq.price = roundAssetPrice(acq.price * acqBoost, acq.price, isDelistableMarket(acq.market) ? 1 : 10);
      acq.history.push(acq.price);
      if (acq.history.length > 45) acq.history.shift();
      acq.flash = acqBoost >= 1 ? 'up' : 'down';

      if (tgtHeldQty > 0) {
        delete state.holdings[tgt.id];
      }
      state.limitOrders = state.limitOrders.filter(o => o.stockId !== tgt.id);
      state.favorites = state.favorites.filter(f => f !== tgt.id);
      state.activeStories = state.activeStories.filter(st => st.stockId !== tgt.id);
      delete state.stockMomentum[tgt.id];

      const nextPos = [];
      for (const p of state.positions) {
        if (p.stockId !== tgt.id) { nextPos.push(p); continue; }
        const exitP = tgt.price * 1.1;
        const pnl = p.side === 'LONG' ? (exitP - p.entryPrice) * p.qty : (p.entryPrice - exitP) * p.qty;
        const ret = Math.max(0, Math.round(p.margin + pnl));
        state.cash = Math.min(1e250, state.cash + ret);
      }
      state.positions = nextPos;
      if (!Array.isArray(state.removedStockIds)) state.removedStockIds = [];
      if (!state.removedStockIds.includes(tgt.id)) state.removedStockIds.push(tgt.id);
      state.stocks = state.stocks.filter(x => x.id !== tgt.id);

      state.news.unshift({
        day: state.day,
        dateStr: formatDate(state.date),
        tag: 'M&A',
        stockId: acq.id,
        isMega: true,
        title: `🤝 [M&A 전격 인수] ${acq.name}, ${tgt.name} ${formatKRW(maCost)}에 흡수 합병!`,
        desc: `${synLabel} 반영! ${acq.name}의 월 매출과 성장 잠재력이 영구 재편되었습니다.`
      });
      SoundFX.buy();
      showToast(`🤝 M&A 완료! ${acq.name} ← ${tgt.name} (${synLabel})`, 'buy');
      renderAll();
      return true;
    }

    function changeFarmSlotCrop(landId, slotIdx, newStockId) {
      const land = state.realEstate.find(l => l.id === landId);
      if (!land || land.category !== 'FARM') return false;
      const allocs = syncFarmAlloc(land);
      const slot = allocs[slotIdx];
      const newCrop = getStock(newStockId);
      if (!slot || !newCrop || newCrop.market !== 'AGRI') return false;
      if (slot.stockId === newStockId) return false;
      if (allocs.some((a, i) => i !== slotIdx && a.stockId === newStockId)) {
        SoundFX.error();
        showToast('이미 다른 구획에 배정된 작물입니다.', 'warn');
        return false;
      }
      if (land.owned > 0 && slot.units > 0) {
        const fee = Math.round(land.price * slot.units * 0.02);
        if (state.cash < fee) {
          SoundFX.error();
          showToast(`개간·파종 비용(${formatKRW(fee)}, 평가액 2%)이 부족합니다!`, 'warn');
          return false;
        }
        state.cash -= fee;
        land.prepMonths = 1;
        slot.stockId = newStockId;
        if (slotIdx === 0) land.cropStockId = newStockId;
        SoundFX.buy();
        showToast(`🚜 [${land.city}] ${slot.units}구좌 작물 변경 (${newCrop.name}) · 개간비 ${formatKRW(fee)}, 1개월 파종준비(수확 50%)`, 'info');
      } else {
        slot.stockId = newStockId;
        if (slotIdx === 0) land.cropStockId = newStockId;
        SoundFX.buy();
        showToast(`🌾 [${land.city}] 구획 작물을 ${newCrop.name}(으)로 설정했습니다.`, 'info');
      }
      renderAll();
      return true;
    }

    function addFarmCropSlot(landId) {
      const land = state.realEstate.find(l => l.id === landId);
      if (!land || land.category !== 'FARM') return false;
      const allocs = syncFarmAlloc(land);
      if (allocs.length >= 4) {
        SoundFX.error();
        showToast('농장은 최대 4개 작물 구획까지 나눌 수 있습니다.', 'warn');
        return false;
      }
      const used = new Set(allocs.map(a => a.stockId));
      const agri = state.stocks.filter(s => s.market === 'AGRI' && !used.has(s.id));
      if (agri.length === 0) return false;
      const preferred = agri.find(s => s.agriGroup === land.affinityGroup) || agri[0];
      allocs.push({ stockId: preferred.id, units: 0 });
      SoundFX.buy();
      showToast(`🌱 [${land.city}] 새 작물 구획(${preferred.name})을 추가했습니다.`, 'info');
      renderRightPanel();
      return true;
    }

    function moveFarmUnits(landId, slotIdx, deltaUnits) {
      const land = state.realEstate.find(l => l.id === landId);
      if (!land || land.category !== 'FARM' || land.owned <= 0) return false;
      const allocs = syncFarmAlloc(land);
      if (allocs.length < 2 || slotIdx <= 0 || !allocs[slotIdx]) return false;
      const slot = allocs[slotIdx];
      let moved = 0;
      if (deltaUnits > 0) {
        const donorIdx = allocs.reduce((best, a, idx) => (idx !== slotIdx && a.units > (best === -1 ? 0 : allocs[best].units) ? idx : best), -1);
        if (donorIdx === -1 || allocs[donorIdx].units <= 0) {
          SoundFX.error();
          showToast('이동할 수 있는 잔여 구좌가 없습니다.', 'warn');
          return false;
        }
        moved = Math.min(deltaUnits, allocs[donorIdx].units);
        const fee = Math.round(land.price * moved * 0.02);
        if (state.cash < fee) {
          SoundFX.error();
          showToast(`구획 재배치 개간비(${formatKRW(fee)})가 부족합니다!`, 'warn');
          return false;
        }
        state.cash -= fee;
        allocs[donorIdx].units -= moved;
        slot.units += moved;
        land.prepMonths = 1;
        SoundFX.buy();
        showToast(`🚜 ${moved}구좌 재배치 완료 · 개간비 ${formatKRW(fee)}, 1개월 파종준비(수확 50%)`, 'info');
      } else if (deltaUnits < 0) {
        moved = Math.min(Math.abs(deltaUnits), slot.units);
        if (moved <= 0) return false;
        const fee = Math.round(land.price * moved * 0.02);
        if (state.cash < fee) {
          SoundFX.error();
          showToast(`구획 재배치 개간비(${formatKRW(fee)})가 부족합니다!`, 'warn');
          return false;
        }
        state.cash -= fee;
        slot.units -= moved;
        allocs[0].units += moved;
        land.prepMonths = 1;
        SoundFX.buy();
        showToast(`🚜 ${moved}구좌 기본 구획으로 이동 · 개간비 ${formatKRW(fee)}, 1개월 파종준비(수확 50%)`, 'info');
      }
      renderAll();
      return true;
    }

    function splitFarmEvenly(landId) {
      const land = state.realEstate.find(l => l.id === landId);
      if (!land || land.category !== 'FARM' || land.owned <= 0) return false;
      const allocs = syncFarmAlloc(land);
      if (allocs.length < 2) {
        showToast('먼저 [+ 구획 추가]로 2개 이상의 작물을 배치하세요.', 'info');
        return false;
      }
      const n = allocs.length;
      const base = Math.floor(land.owned / n);
      const rem = land.owned % n;
      let movedUnits = 0;
      const targets = allocs.map((_, i) => base + (i < rem ? 1 : 0));
      for (let i = 0; i < n; i++) {
        if (targets[i] > allocs[i].units) movedUnits += (targets[i] - allocs[i].units);
      }
      if (movedUnits === 0) return false;
      const fee = Math.round(land.price * movedUnits * 0.02);
      if (state.cash < fee) {
        SoundFX.error();
        showToast(`균등 분할 개간비(${formatKRW(fee)})가 부족합니다!`, 'warn');
        return false;
      }
      state.cash -= fee;
      for (let i = 0; i < n; i++) allocs[i].units = targets[i];
      land.prepMonths = 1;
      SoundFX.buy();
      showToast(`⚖️ [${land.city}] ${n}개 작물 균등 분할 완료! (개간비 ${formatKRW(fee)}, 1개월 파종준비)`, 'info');
      renderAll();
      return true;
    }

    function removeFarmCropSlot(landId, slotIdx) {
      const land = state.realEstate.find(l => l.id === landId);
      if (!land || land.category !== 'FARM') return false;
      const allocs = syncFarmAlloc(land);
      if (allocs.length <= 1 || slotIdx <= 0 || !allocs[slotIdx]) return false;
      const removed = allocs[slotIdx];
      if (removed.units > 0) {
        const fee = Math.round(land.price * removed.units * 0.02);
        if (state.cash < fee) {
          SoundFX.error();
          showToast(`구획 통합 개간비(${formatKRW(fee)})가 부족합니다!`, 'warn');
          return false;
        }
        state.cash -= fee;
        allocs[0].units += removed.units;
        land.prepMonths = 1;
      }
      allocs.splice(slotIdx, 1);
      SoundFX.sell();
      showToast(`🌾 [${land.city}] 구획을 정리했습니다.`, 'info');
      renderAll();
      return true;
    }
