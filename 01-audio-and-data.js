    // ==========================================
    // 1. Audio Engine (Web Audio API)
    // ==========================================
    const SoundFX = (() => {
      let ctx = null;
      let muted = false;

      function ensureCtx() {
        if (!ctx) {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (AudioCtx) ctx = new AudioCtx();
        }
        if (ctx && ctx.state === 'suspended') ctx.resume();
      }

      function playTone(freq, duration, type = 'sine', gainVal = 0.08) {
        if (muted) return;
        ensureCtx();
        if (!ctx) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        gain.gain.setValueAtTime(gainVal, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + duration);
      }

      return {
        toggleMute() {
          muted = !muted;
          return muted;
        },
        isMuted() { return muted; },
        buy() {
          playTone(523.25, 0.09, 'triangle', 0.09);
          setTimeout(() => playTone(659.25, 0.12, 'triangle', 0.09), 60);
        },
        sell() {
          playTone(659.25, 0.09, 'triangle', 0.08);
          setTimeout(() => playTone(493.88, 0.12, 'triangle', 0.08), 60);
        },
        news() {
          playTone(880, 0.08, 'sine', 0.06);
          setTimeout(() => playTone(1046.5, 0.14, 'sine', 0.06), 80);
        },
        error() {
          playTone(220, 0.14, 'sawtooth', 0.06);
        }
      };
    })();

    // ==========================================
    // 2. Game Data & Initial Configuration
    // ==========================================
    const INITIAL_CASH = 10000000; // 1천만 원
    const MARKET_LABELS = {
      KOSPI: '코스피',
      KOSDAQ: '코스닥',
      NASDAQ: '나스닥',
      NYSE: '뉴욕(NYSE)',
      EUR: '유럽(EUR)',
      TSE: '일본(도쿄)',
      SSE: '중국(상하이)',
      FX: '외환·통화',
      COMMODITY: '원자재',
      AGRI: '농산물',
      CRYPTO: '가상자산(코인)'
    };

    const SECTORS = {
      IT:          { name: 'IT·반도체',    cycle: 1 },
      AI:          { name: 'AI·로봇',      cycle: 1 },
      BIO:         { name: '바이오·제약',  cycle: 0 },
      AUTO:        { name: '자동차',       cycle: 0 },
      ENERGY:      { name: '정유·에너지',  cycle: 0 },
      CHEM:        { name: '화학·2차전지', cycle: 0 },
      STEEL:       { name: '철강·중공업',  cycle: 0 },
      FIN:         { name: '금융·은행',    cycle: 0 },
      MEDIA:       { name: '미디어·엔터',  cycle: 0 },
      CONSUMER:    { name: '생필품·식품',  cycle: 0 },
      INFRA:       { name: '공공인프라',   cycle: 0 },
      RETAIL:      { name: '호텔·백화점',  cycle: 0 },
      METAPHYSICS:    { name: '형이상물리',    cycle: 1 },
      DATING_2D:      { name: '이차원 데이팅', cycle: 1 },
      INTERSTELLAR:   { name: '성간 물질',     cycle: 1 },
      SUBSPACE_TRADE: { name: '아차원 무역',   cycle: 1 },
      FX_ASSET:    { name: '통화(FX)',      cycle: 0 },
      RAW_MAT:     { name: '원자재',        cycle: 0 },
      AGRI_ASSET:  { name: '농산물·곡물',   cycle: 0 },
      CRYPTO_ASSET:{ name: '코인(가상자산)',cycle: 0 }
    };

    const STOCK_TEMPLATES = [
      // 1. IT·반도체
      { id: 'k1',  name: '삼선전자',         ticker: '005930', market: 'KOSPI',  sector: 'IT', basePrice: 72000,  vol: 0.026, rateSens: -0.6, fxSens: 0.3 },
      { id: 'k2',  name: '하이닉스랩',       ticker: '000660', market: 'KOSPI',  sector: 'IT', basePrice: 185000, vol: 0.038, rateSens: -0.8, fxSens: 0.4 },
      { id: 'u1',  name: '엔비디아',         ticker: 'NVDA',   market: 'NASDAQ', sector: 'IT', basePriceUsd: 135,  vol: 0.046, rateSens: -1.0, fxSens: 1.0 },
      { id: 'u2',  name: '애플',             ticker: 'AAPL',   market: 'NASDAQ', sector: 'IT', basePriceUsd: 225,  vol: 0.025, rateSens: -0.6, fxSens: 1.0 },
      { id: 'u25', name: '마이크로소프트',   ticker: 'MSFT',   market: 'NASDAQ', sector: 'IT', basePriceUsd: 425,  vol: 0.024, rateSens: -0.7, fxSens: 1.0 },
      { id: 'u26', name: '브로드컴',         ticker: 'AVGO',   market: 'NASDAQ', sector: 'IT', basePriceUsd: 175,  vol: 0.039, rateSens: -0.9, fxSens: 1.0 },
      { id: 'u27', name: 'AMD 반도체',       ticker: 'AMD',    market: 'NASDAQ', sector: 'IT', basePriceUsd: 138,  vol: 0.048, rateSens: -1.0, fxSens: 1.0 },
      { id: 'u28', name: '퀄컴',             ticker: 'QCOM',   market: 'NASDAQ', sector: 'IT', basePriceUsd: 162,  vol: 0.034, rateSens: -0.8, fxSens: 1.0 },
      { id: 'n13', name: 'TSMC (ADR)',       ticker: 'TSM',    market: 'NYSE',   sector: 'IT', basePriceUsd: 192,  vol: 0.036, rateSens: -0.8, fxSens: 1.0 },
      { id: 'n14', name: '오라클',           ticker: 'ORCL',   market: 'NYSE',   sector: 'IT', basePriceUsd: 178,  vol: 0.029, rateSens: -0.6, fxSens: 1.0 },
      { id: 'j1',  name: '도쿄일렉트론',     ticker: '8035.T', market: 'TSE',    sector: 'IT', basePrice: 245000, vol: 0.034, rateSens: -0.7, fxSens: 0.6 },
      { id: 'c1',  name: 'SMIC반도체',       ticker: '0981.S', market: 'SSE',    sector: 'IT', basePrice: 54000,  vol: 0.044, rateSens: -0.5, fxSens: 0.5 },

      // 2. AI·로봇
      { id: 'k9',  name: '네이버AI',         ticker: '035420', market: 'KOSPI',  sector: 'AI', basePrice: 192000, vol: 0.036, rateSens: -1.0, fxSens: 0.1 },
      { id: 'k10', name: '두산로보틱스',     ticker: '454910', market: 'KOSPI',  sector: 'AI', basePrice: 68500,  vol: 0.050, rateSens: -1.1, fxSens: 0.2 },
      { id: 'u9',  name: '팔란티어',         ticker: 'PLTR',   market: 'NASDAQ', sector: 'AI', basePriceUsd: 78,   vol: 0.054, rateSens: -1.2, fxSens: 1.0 },
      { id: 'u29', name: '알파벳 (구글)',    ticker: 'GOOGL',  market: 'NASDAQ', sector: 'AI', basePriceUsd: 185,  vol: 0.029, rateSens: -0.8, fxSens: 1.0 },
      { id: 'u30', name: '메타 플랫폼스',    ticker: 'META',   market: 'NASDAQ', sector: 'AI', basePriceUsd: 595,  vol: 0.037, rateSens: -0.9, fxSens: 1.0 },
      { id: 'u31', name: '아마존닷컴',       ticker: 'AMZN',   market: 'NASDAQ', sector: 'AI', basePriceUsd: 215,  vol: 0.031, rateSens: -0.8, fxSens: 1.0 },
      { id: 'u32', name: '인튜이티브서지컬', ticker: 'ISRG',   market: 'NASDAQ', sector: 'AI', basePriceUsd: 530,  vol: 0.034, rateSens: -0.8, fxSens: 1.0 },
      { id: 'n15', name: '세일즈포스',       ticker: 'CRM',    market: 'NYSE',   sector: 'AI', basePriceUsd: 345,  vol: 0.033, rateSens: -0.9, fxSens: 1.0 },
      { id: 'j2',  name: '화낙로보틱스',     ticker: '6954.T', market: 'TSE',    sector: 'AI', basePrice: 41200,  vol: 0.030, rateSens: -0.6, fxSens: 0.6 },
      { id: 'c2',  name: '바이두AI',         ticker: 'BIDU.S', market: 'SSE',    sector: 'AI', basePrice: 118000, vol: 0.043, rateSens: -0.8, fxSens: 0.5 },

      // 3. 바이오·제약
      { id: 'k3',  name: '셀트리온',         ticker: '068270', market: 'KOSPI',  sector: 'BIO', basePrice: 178000, vol: 0.042, rateSens: -1.1, fxSens: 0.2 },
      { id: 'k4',  name: '한미약품',         ticker: '128940', market: 'KOSPI',  sector: 'BIO', basePrice: 315000, vol: 0.048, rateSens: -1.2, fxSens: 0.1 },
      { id: 'u3',  name: '모더나',           ticker: 'MRNA',   market: 'NASDAQ', sector: 'BIO', basePriceUsd: 48,   vol: 0.056, rateSens: -1.3, fxSens: 1.0 },
      { id: 'u33', name: '암젠',             ticker: 'AMGN',   market: 'NASDAQ', sector: 'BIO', basePriceUsd: 295,  vol: 0.026, rateSens: -0.5, fxSens: 1.0 },
      { id: 'u34', name: '버텍스 파마',      ticker: 'VRTX',   market: 'NASDAQ', sector: 'BIO', basePriceUsd: 465,  vol: 0.032, rateSens: -0.7, fxSens: 1.0 },
      { id: 'n1',  name: '존슨앤존슨',       ticker: 'JNJ',    market: 'NYSE',   sector: 'BIO', basePriceUsd: 158,  vol: 0.018, rateSens: -0.2, fxSens: 1.0 },
      { id: 'n16', name: '일라이 릴리',      ticker: 'LLY',    market: 'NYSE',   sector: 'BIO', basePriceUsd: 810,  vol: 0.035, rateSens: -0.8, fxSens: 1.0 },
      { id: 'n17', name: '화이자',           ticker: 'PFE',    market: 'NYSE',   sector: 'BIO', basePriceUsd: 27,   vol: 0.024, rateSens: -0.3, fxSens: 1.0 },
      { id: 'n18', name: '머크 (MSD)',       ticker: 'MRK',    market: 'NYSE',   sector: 'BIO', basePriceUsd: 102,  vol: 0.022, rateSens: -0.3, fxSens: 1.0 },
      { id: 'n19', name: '애브비',           ticker: 'ABBV',   market: 'NYSE',   sector: 'BIO', basePriceUsd: 185,  vol: 0.023, rateSens: -0.4, fxSens: 1.0 },
      { id: 'j3',  name: '다케다제약',       ticker: '4502.T', market: 'TSE',    sector: 'BIO', basePrice: 42500,  vol: 0.024, rateSens: -0.4, fxSens: 0.5 },

      // 4. 자동차
      { id: 'k11', name: '현대차',           ticker: '005380', market: 'KOSPI',  sector: 'AUTO', basePrice: 245000, vol: 0.028, rateSens: -0.4, fxSens: 0.5 },
      { id: 'k12', name: '기아',             ticker: '000270', market: 'KOSPI',  sector: 'AUTO', basePrice: 112000, vol: 0.029, rateSens: -0.4, fxSens: 0.5 },
      { id: 'u11', name: '테슬라',           ticker: 'TSLA',   market: 'NASDAQ', sector: 'AUTO', basePriceUsd: 310,  vol: 0.052, rateSens: -1.0, fxSens: 1.0 },
      { id: 'u35', name: '리비안',           ticker: 'RIVN',   market: 'NASDAQ', sector: 'AUTO', basePriceUsd: 14,   vol: 0.056, rateSens: -1.1, fxSens: 1.0 },
      { id: 'n2',  name: '포드 모터',        ticker: 'F',      market: 'NYSE',   sector: 'AUTO', basePriceUsd: 11,   vol: 0.028, rateSens: -0.5, fxSens: 1.0 },
      { id: 'n20', name: '제너럴 모터스(GM)',ticker: 'GM',     market: 'NYSE',   sector: 'AUTO', basePriceUsd: 54,   vol: 0.029, rateSens: -0.5, fxSens: 1.0 },
      { id: 'n21', name: '우버 테크놀로지',  ticker: 'UBER',   market: 'NYSE',   sector: 'AUTO', basePriceUsd: 72,   vol: 0.036, rateSens: -0.7, fxSens: 1.0 },
      { id: 'j4',  name: '도요타자동차',     ticker: '7203.T', market: 'TSE',    sector: 'AUTO', basePrice: 28500,  vol: 0.022, rateSens: -0.3, fxSens: 0.7 },
      { id: 'c3',  name: '비야디(BYD)',      ticker: '1211.S', market: 'SSE',    sector: 'AUTO', basePrice: 48500,  vol: 0.043, rateSens: -0.6, fxSens: 0.5 },

      // 5. 정유·에너지
      { id: 'k13', name: 'S-Oil',            ticker: '010950', market: 'KOSPI',  sector: 'ENERGY', basePrice: 64500,  vol: 0.028, rateSens: 0.1,  fxSens: 0.4 },
      { id: 'k14', name: 'SK이노베이션',     ticker: '096770', market: 'KOSPI',  sector: 'ENERGY', basePrice: 118000, vol: 0.032, rateSens: -0.3, fxSens: 0.3 },
      { id: 'n3',  name: '엑손모빌',         ticker: 'XOM',    market: 'NYSE',   sector: 'ENERGY', basePriceUsd: 116,  vol: 0.022, rateSens: 0.2,  fxSens: 1.0 },
      { id: 'n4',  name: '셰브론',           ticker: 'CVX',    market: 'NYSE',   sector: 'ENERGY', basePriceUsd: 158,  vol: 0.021, rateSens: 0.1,  fxSens: 1.0 },
      { id: 'n22', name: '코노코필립스',     ticker: 'COP',    market: 'NYSE',   sector: 'ENERGY', basePriceUsd: 108,  vol: 0.026, rateSens: 0.1,  fxSens: 1.0 },
      { id: 'n23', name: '옥시덴탈 페트롤',  ticker: 'OXY',    market: 'NYSE',   sector: 'ENERGY', basePriceUsd: 52,   vol: 0.029, rateSens: 0.0,  fxSens: 1.0 },
      { id: 'n24', name: '슐럼버거 (SLB)',   ticker: 'SLB',    market: 'NYSE',   sector: 'ENERGY', basePriceUsd: 44,   vol: 0.028, rateSens: 0.0,  fxSens: 1.0 },
      { id: 'c4',  name: '페트로차이나',     ticker: '0857.S', market: 'SSE',    sector: 'ENERGY', basePrice: 14500,  vol: 0.026, rateSens: 0.1,  fxSens: 0.4 },

      // 6. 화학·2차전지
      { id: 'k15', name: 'LG화학',           ticker: '051910', market: 'KOSPI',  sector: 'CHEM', basePrice: 342000, vol: 0.036, rateSens: -0.7, fxSens: 0.3 },
      { id: 'k16', name: '삼성SDI',          ticker: '006400', market: 'KOSPI',  sector: 'CHEM', basePrice: 285000, vol: 0.038, rateSens: -0.8, fxSens: 0.3 },
      { id: 'u36', name: '린데 (산업가스)',  ticker: 'LIN',    market: 'NASDAQ', sector: 'CHEM', basePriceUsd: 445,  vol: 0.020, rateSens: -0.3, fxSens: 1.0 },
      { id: 'n5',  name: '다우 케미칼',      ticker: 'DOW',    market: 'NYSE',   sector: 'CHEM', basePriceUsd: 48,   vol: 0.027, rateSens: -0.3, fxSens: 1.0 },
      { id: 'n25', name: '앨버말 (리튬)',    ticker: 'ALB',    market: 'NYSE',   sector: 'CHEM', basePriceUsd: 98,   vol: 0.045, rateSens: -0.7, fxSens: 1.0 },
      { id: 'n26', name: '에어 프로덕츠',    ticker: 'APD',    market: 'NYSE',   sector: 'CHEM', basePriceUsd: 315,  vol: 0.022, rateSens: -0.3, fxSens: 1.0 },
      { id: 'n27', name: '셔윈 윌리엄즈',    ticker: 'SHW',    market: 'NYSE',   sector: 'CHEM', basePriceUsd: 375,  vol: 0.023, rateSens: -0.4, fxSens: 1.0 },
      { id: 'c5',  name: 'CATL배터리',       ticker: '3007.S', market: 'SSE',    sector: 'CHEM', basePrice: 49200,  vol: 0.041, rateSens: -0.6, fxSens: 0.5 },

      // 7. 철강·중공업
      { id: 'k5',  name: 'POSCO홀딩스',      ticker: '005490', market: 'KOSPI',  sector: 'STEEL', basePrice: 382000, vol: 0.028, rateSens: -0.2, fxSens: 0.3 },
      { id: 'k6',  name: '현대제철',         ticker: '004020', market: 'KOSPI',  sector: 'STEEL', basePrice: 34500,  vol: 0.029, rateSens: -0.3, fxSens: 0.2 },
      { id: 'n6',  name: '캐터필라',         ticker: 'CAT',    market: 'NYSE',   sector: 'STEEL', basePriceUsd: 365,  vol: 0.025, rateSens: -0.2, fxSens: 1.0 },
      { id: 'n28', name: '뉴코 (Nucor)',     ticker: 'NUE',    market: 'NYSE',   sector: 'STEEL', basePriceUsd: 148,  vol: 0.029, rateSens: -0.3, fxSens: 1.0 },
      { id: 'n29', name: '프리포트 맥모란',  ticker: 'FCX',    market: 'NYSE',   sector: 'STEEL', basePriceUsd: 45,   vol: 0.033, rateSens: -0.3, fxSens: 1.0 },
      { id: 'n30', name: '디어앤코 (Deere)', ticker: 'DE',     market: 'NYSE',   sector: 'STEEL', basePriceUsd: 420,  vol: 0.024, rateSens: -0.3, fxSens: 1.0 },
      { id: 'n31', name: '보잉 (항공방산)',  ticker: 'BA',     market: 'NYSE',   sector: 'STEEL', basePriceUsd: 165,  vol: 0.034, rateSens: -0.4, fxSens: 1.0 },
      { id: 'j5',  name: '일본제철',         ticker: '5401.T', market: 'TSE',    sector: 'STEEL', basePrice: 32500,  vol: 0.025, rateSens: -0.2, fxSens: 0.5 },
      { id: 'c6',  name: '바오산철강',       ticker: '6000.S', market: 'SSE',    sector: 'STEEL', basePrice: 12800,  vol: 0.029, rateSens: -0.2, fxSens: 0.4 },

      // 8. 금융·은행
      { id: 'k7',  name: 'KB금융',           ticker: '105560', market: 'KOSPI',  sector: 'FIN', basePrice: 82000,  vol: 0.019, rateSens: 0.9,  fxSens: -0.1 },
      { id: 'k8',  name: '신한지주',         ticker: '055550', market: 'KOSPI',  sector: 'FIN', basePrice: 51000,  vol: 0.018, rateSens: 0.85, fxSens: -0.1 },
      { id: 'n7',  name: 'JP모건 체이스',    ticker: 'JPM',    market: 'NYSE',   sector: 'FIN', basePriceUsd: 240,  vol: 0.020, rateSens: 0.95, fxSens: 1.0 },
      { id: 'n8',  name: '골드만삭스',       ticker: 'GS',     market: 'NYSE',   sector: 'FIN', basePriceUsd: 540,  vol: 0.024, rateSens: 0.85, fxSens: 1.0 },
      { id: 'n32', name: '뱅크오브아메리카', ticker: 'BAC',    market: 'NYSE',   sector: 'FIN', basePriceUsd: 45,   vol: 0.022, rateSens: 0.9,  fxSens: 1.0 },
      { id: 'n33', name: '버크셔 해서웨이',  ticker: 'BRK.B',  market: 'NYSE',   sector: 'FIN', basePriceUsd: 465,  vol: 0.015, rateSens: 0.4,  fxSens: 1.0 },
      { id: 'n34', name: '비자 (Visa)',      ticker: 'V',      market: 'NYSE',   sector: 'FIN', basePriceUsd: 310,  vol: 0.018, rateSens: 0.2,  fxSens: 1.0 },
      { id: 'n35', name: '블랙록',           ticker: 'BLK',    market: 'NYSE',   sector: 'FIN', basePriceUsd: 1020, vol: 0.023, rateSens: 0.5,  fxSens: 1.0 },
      { id: 'j6',  name: '미쓰비시UFJ',      ticker: '8306.T', market: 'TSE',    sector: 'FIN', basePrice: 17500,  vol: 0.021, rateSens: 0.9,  fxSens: 0.4 },

      // 9. 미디어·엔터
      { id: 'k17', name: '하이브',           ticker: '352820', market: 'KOSPI',  sector: 'MEDIA', basePrice: 215000, vol: 0.042, rateSens: -0.6, fxSens: 0.3 },
      { id: 'k18', name: 'CJ ENM',           ticker: '035760', market: 'KOSPI',  sector: 'MEDIA', basePrice: 74000,  vol: 0.035, rateSens: -0.5, fxSens: 0.1 },
      { id: 'u17', name: '넷플릭스',         ticker: 'NFLX',   market: 'NASDAQ', sector: 'MEDIA', basePriceUsd: 890,  vol: 0.036, rateSens: -0.7, fxSens: 1.0 },
      { id: 'u37', name: '워너브라더스',     ticker: 'WBD',    market: 'NASDAQ', sector: 'MEDIA', basePriceUsd: 11,   vol: 0.044, rateSens: -0.6, fxSens: 1.0 },
      { id: 'n9',  name: '월트 디즈니',      ticker: 'DIS',    market: 'NYSE',   sector: 'MEDIA', basePriceUsd: 114,  vol: 0.029, rateSens: -0.4, fxSens: 1.0 },
      { id: 'n36', name: '스포티파이',       ticker: 'SPOT',   market: 'NYSE',   sector: 'MEDIA', basePriceUsd: 465,  vol: 0.041, rateSens: -0.7, fxSens: 1.0 },
      { id: 'n37', name: '소니 그룹 (ADR)',  ticker: 'SONY',   market: 'NYSE',   sector: 'MEDIA', basePriceUsd: 21,   vol: 0.027, rateSens: -0.3, fxSens: 1.0 },
      { id: 'j7',  name: '닌텐도',           ticker: '7974.T', market: 'TSE',    sector: 'MEDIA', basePrice: 89000,  vol: 0.030, rateSens: -0.3, fxSens: 0.6 },
      { id: 'c7',  name: '텐센트홀딩스',     ticker: '0700.S', market: 'SSE',    sector: 'MEDIA', basePrice: 74500,  vol: 0.037, rateSens: -0.5, fxSens: 0.5 },

      // 10. 생필품·식품
      { id: 'k19', name: '농심',             ticker: '004370', market: 'KOSPI',  sector: 'CONSUMER', basePrice: 412000, vol: 0.019, rateSens: -0.1, fxSens: 0.2 },
      { id: 'k20', name: 'LG생활건강',       ticker: '051900', market: 'KOSPI',  sector: 'CONSUMER', basePrice: 335000, vol: 0.023, rateSens: -0.2, fxSens: 0.2 },
      { id: 'u20', name: '코스트코',         ticker: 'COST',   market: 'NASDAQ', sector: 'CONSUMER', basePriceUsd: 920,  vol: 0.018, rateSens: -0.2, fxSens: 1.0 },
      { id: 'u38', name: '펩시코',           ticker: 'PEP',    market: 'NASDAQ', sector: 'CONSUMER', basePriceUsd: 162,  vol: 0.014, rateSens: 0.0,  fxSens: 1.0 },
      { id: 'u39', name: '몬델리즈',         ticker: 'MDLZ',   market: 'NASDAQ', sector: 'CONSUMER', basePriceUsd: 66,   vol: 0.015, rateSens: 0.0,  fxSens: 1.0 },
      { id: 'n10', name: '코카콜라',         ticker: 'KO',     market: 'NYSE',   sector: 'CONSUMER', basePriceUsd: 64,   vol: 0.013, rateSens: 0.0,  fxSens: 1.0 },
      { id: 'n11', name: '월마트',           ticker: 'WMT',    market: 'NYSE',   sector: 'CONSUMER', basePriceUsd: 92,   vol: 0.016, rateSens: -0.1, fxSens: 1.0 },
      { id: 'n38', name: '프록터앤갬블(P&G)',ticker: 'PG',     market: 'NYSE',   sector: 'CONSUMER', basePriceUsd: 172,  vol: 0.014, rateSens: 0.0,  fxSens: 1.0 },
      { id: 'n39', name: '맥도날드',         ticker: 'MCD',    market: 'NYSE',   sector: 'CONSUMER', basePriceUsd: 295,  vol: 0.016, rateSens: -0.1, fxSens: 1.0 },

      // 11. 공공인프라
      { id: 'k21', name: '한국전력',         ticker: '015760', market: 'KOSPI',  sector: 'INFRA', basePrice: 23500,  vol: 0.021, rateSens: -0.4, fxSens: -0.4 },
      { id: 'k22', name: '한국가스공사',     ticker: '036460', market: 'KOSPI',  sector: 'INFRA', basePrice: 39800,  vol: 0.022, rateSens: -0.3, fxSens: -0.3 },
      { id: 'u40', name: '엑셀론 (전력)',    ticker: 'EXC',    market: 'NASDAQ', sector: 'INFRA', basePriceUsd: 39,   vol: 0.016, rateSens: -0.5, fxSens: 1.0 },
      { id: 'n12', name: '넥스트라 에너지',  ticker: 'NEE',    market: 'NYSE',   sector: 'INFRA', basePriceUsd: 74,   vol: 0.019, rateSens: -0.6, fxSens: 1.0 },
      { id: 'n40', name: '듀크 에너지',      ticker: 'DUK',    market: 'NYSE',   sector: 'INFRA', basePriceUsd: 112,  vol: 0.015, rateSens: -0.5, fxSens: 1.0 },
      { id: 'n41', name: '서던 컴퍼니',      ticker: 'SO',     market: 'NYSE',   sector: 'INFRA', basePriceUsd: 86,   vol: 0.015, rateSens: -0.5, fxSens: 1.0 },
      { id: 'n42', name: '아메리칸 워터',    ticker: 'AWK',    market: 'NYSE',   sector: 'INFRA', basePriceUsd: 132,  vol: 0.016, rateSens: -0.5, fxSens: 1.0 },

      // 12. 호텔·백화점
      { id: 'k23', name: '호텔신라',         ticker: '008770', market: 'KOSPI',  sector: 'RETAIL', basePrice: 46500,  vol: 0.030, rateSens: -0.3, fxSens: -0.2 },
      { id: 'k24', name: '신세계',           ticker: '004170', market: 'KOSPI',  sector: 'RETAIL', basePrice: 158000, vol: 0.025, rateSens: -0.3, fxSens: -0.1 },
      { id: 'u23', name: '메리어트 인터내셔널',ticker: 'MAR',  market: 'NASDAQ', sector: 'RETAIL', basePriceUsd: 278,  vol: 0.025, rateSens: -0.3, fxSens: 1.0 },
      { id: 'u41', name: '스타벅스',         ticker: 'SBUX',   market: 'NASDAQ', sector: 'RETAIL', basePriceUsd: 98,   vol: 0.026, rateSens: -0.3, fxSens: 1.0 },
      { id: 'n43', name: '힐튼 월드와이드',  ticker: 'HLT',    market: 'NYSE',   sector: 'RETAIL', basePriceUsd: 248,  vol: 0.024, rateSens: -0.3, fxSens: 1.0 },
      { id: 'n44', name: '홈디포',           ticker: 'HD',     market: 'NYSE',   sector: 'RETAIL', basePriceUsd: 410,  vol: 0.022, rateSens: -0.4, fxSens: 1.0 },
      { id: 'n45', name: '랄프로렌',         ticker: 'RL',     market: 'NYSE',   sector: 'RETAIL', basePriceUsd: 225,  vol: 0.029, rateSens: -0.3, fxSens: 1.0 },
      { id: 'c8',  name: '중국면세그룹',     ticker: '1880.S', market: 'SSE',    sector: 'RETAIL', basePrice: 21500,  vol: 0.034, rateSens: -0.3, fxSens: 0.3 },

      // 13. ✨ 형이상물리 섹터
      { id: 'm1',  name: '아카식퀀텀',       ticker: 'AKSH',   market: 'KOSPI',  sector: 'METAPHYSICS', basePrice: 124000, vol: 0.062, rateSens: -0.8, fxSens: 0.3 },
      { id: 'm2',  name: '에테르중공업',     ticker: 'AETH',   market: 'KOSPI',  sector: 'METAPHYSICS', basePrice: 89000,  vol: 0.056, rateSens: -0.6, fxSens: 0.4 },
      { id: 'm3',  name: '크로노스랩스',     ticker: 'CHRN',   market: 'NASDAQ', sector: 'METAPHYSICS', basePriceUsd: 195,  vol: 0.068, rateSens: -1.1, fxSens: 1.0 },
      { id: 'm4',  name: '옴니버스코어',     ticker: 'OMNI',   market: 'NYSE',   sector: 'METAPHYSICS', basePriceUsd: 310,  vol: 0.058, rateSens: -0.7, fxSens: 1.0 },
      { id: 'm5',  name: '제로포인트전력',   ticker: 'ZPE.T',  market: 'TSE',    sector: 'METAPHYSICS', basePrice: 148000, vol: 0.054, rateSens: -0.5, fxSens: 0.6 },
      { id: 'm6',  name: '타키온통신',       ticker: 'TACH.S', market: 'SSE',    sector: 'METAPHYSICS', basePrice: 67000,  vol: 0.064, rateSens: -0.9, fxSens: 0.5 },

      // 14. 💘 이차원 데이팅 섹터
      { id: 'd1',  name: '미소녀연애AI',     ticker: 'LOVEAI', market: 'KOSPI',  sector: 'DATING_2D', basePrice: 64000,  vol: 0.064, rateSens: -0.7, fxSens: 0.3 },
      { id: 'd2',  name: '홀로그램로맨스',   ticker: 'HOLO',   market: 'KOSPI',  sector: 'DATING_2D', basePrice: 98000,  vol: 0.060, rateSens: -0.6, fxSens: 0.4 },
      { id: 'd3',  name: '도쿄메타연애',     ticker: '2DLV.T', market: 'TSE',    sector: 'DATING_2D', basePrice: 135000, vol: 0.066, rateSens: -0.5, fxSens: 0.6 },
      { id: 'd4',  name: '차원이상형매칭',   ticker: 'WAIFU',  market: 'NASDAQ', sector: 'DATING_2D', basePriceUsd: 112,  vol: 0.070, rateSens: -0.9, fxSens: 1.0 },
      { id: 'd5',  name: '러브시뮬랩',       ticker: 'SIML.S', market: 'SSE',    sector: 'DATING_2D', basePrice: 77000,  vol: 0.062, rateSens: -0.6, fxSens: 0.5 },

      // 15. 통화 (FX)
      { id: 'fx1', name: '미국 달러 (USD/KRW)', ticker: 'USD',  market: 'FX', sector: 'FX_ASSET', basePrice: 138000, vol: 0.010, rateSens: 0.7,  fxSens: 0.0 },
      { id: 'fx2', name: '일본 엔화 (100JPY)',  ticker: 'JPY',  market: 'FX', sector: 'FX_ASSET', basePrice: 91000,  vol: 0.012, rateSens: -0.4, fxSens: 0.0 },
      { id: 'fx3', name: '유럽 유로 (EUR/KRW)', ticker: 'EUR',  market: 'FX', sector: 'FX_ASSET', basePrice: 149000, vol: 0.011, rateSens: 0.3,  fxSens: 0.0 },
      { id: 'fx4', name: '중국 위안 (CNY/KRW)', ticker: 'CNY',  market: 'FX', sector: 'FX_ASSET', basePrice: 19100,  vol: 0.009, rateSens: 0.2,  fxSens: 0.0 },

      // 16. 원자재 (COMMODITY)
      { id: 'cm1', name: '국제 금 (GOLD 1g)',     ticker: 'XAU', market: 'COMMODITY', sector: 'RAW_MAT', basePrice: 124000, vol: 0.015, rateSens: -0.7, fxSens: 0.5 },
      { id: 'cm2', name: '국제 은 (SILVER)',      ticker: 'XAG', market: 'COMMODITY', sector: 'RAW_MAT', basePrice: 43000,  vol: 0.025, rateSens: -0.6, fxSens: 0.5 },
      { id: 'cm3', name: 'WTI 원유 선물지수',     ticker: 'WTI', market: 'COMMODITY', sector: 'RAW_MAT', basePrice: 98000,  vol: 0.032, rateSens: 0.1,  fxSens: 0.4 },
      { id: 'cm4', name: '산업용 구리 (COPPER)',  ticker: 'HG',  market: 'COMMODITY', sector: 'RAW_MAT', basePrice: 62000,  vol: 0.024, rateSens: -0.3, fxSens: 0.4 },
      { id: 'cm5', name: '에반겔리움 광물 (EVG)', ticker: 'EVG', market: 'COMMODITY', sector: 'RAW_MAT', basePrice: 285000, vol: 0.054, rateSens: -0.5, fxSens: 0.6 },
      { id: 'cm6', name: '에보니 광석 (EBN)',       ticker: 'EBN', market: 'COMMODITY', sector: 'RAW_MAT', basePrice: 195000, vol: 0.058, rateSens: -0.4, fxSens: 0.5 },
      { id: 'cm7', name: '글라스 광석 (GLS)',       ticker: 'GLS', market: 'COMMODITY', sector: 'RAW_MAT', basePrice: 142000, vol: 0.055, rateSens: -0.4, fxSens: 0.5 },
      { id: 'cm8', name: '오리하르콘 광석 (ORH)',   ticker: 'ORH', market: 'COMMODITY', sector: 'RAW_MAT', basePrice: 460000, vol: 0.065, rateSens: -0.6, fxSens: 0.6 },

      // 18. 🌌 성간 물질 섹터
      { id: 'is1', name: '성간물류코리아',     ticker: 'STLK',   market: 'KOSPI',  sector: 'INTERSTELLAR', basePrice: 115000, vol: 0.078, rateSens: -0.8, fxSens: 0.4 },
      { id: 'is2', name: '보이저인터스텔라',   ticker: 'VYGR',   market: 'NASDAQ', sector: 'INTERSTELLAR', basePriceUsd: 210,  vol: 0.084, rateSens: -1.0, fxSens: 1.0 },
      { id: 'is3', name: '록히드성간방산',     ticker: 'LKIS',   market: 'NYSE',   sector: 'INTERSTELLAR', basePriceUsd: 480,  vol: 0.075, rateSens: -0.6, fxSens: 1.0 },
      { id: 'is4', name: '하야부사성간채굴',   ticker: 'HYBS.T', market: 'TSE',    sector: 'INTERSTELLAR', basePrice: 168000, vol: 0.080, rateSens: -0.7, fxSens: 0.6 },
      { id: 'is5', name: '창어우주물질',       ticker: 'CHGE.S', market: 'SSE',    sector: 'INTERSTELLAR', basePrice: 94000,  vol: 0.082, rateSens: -0.7, fxSens: 0.5 },

      // 19. 🌀 아차원 무역 섹터
      { id: 'sb1', name: '아차원관세법인',     ticker: 'SUBC',   market: 'KOSPI',  sector: 'SUBSPACE_TRADE', basePrice: 88000,  vol: 0.080, rateSens: -0.7, fxSens: 0.5 },
      { id: 'sb2', name: '포털익스프레스',     ticker: 'PRTL',   market: 'NASDAQ', sector: 'SUBSPACE_TRADE', basePriceUsd: 165,  vol: 0.088, rateSens: -0.9, fxSens: 1.0 },
      { id: 'sb3', name: '멀티버스상사',       ticker: 'MVTR',   market: 'NYSE',   sector: 'SUBSPACE_TRADE', basePriceUsd: 295,  vol: 0.078, rateSens: -0.6, fxSens: 1.0 },
      { id: 'sb4', name: '게이트웨이물산',     ticker: 'GTWY.T', market: 'TSE',    sector: 'SUBSPACE_TRADE', basePrice: 124000, vol: 0.082, rateSens: -0.6, fxSens: 0.6 },
      { id: 'sb5', name: '실크로드차원무역',   ticker: 'SLKD.S', market: 'SSE',    sector: 'SUBSPACE_TRADE', basePrice: 73000,  vol: 0.085, rateSens: -0.7, fxSens: 0.5 },

      // 20. 🇰🇷 코스닥 시장 (16개 전 섹터 × 2종목 = 32종목)
      { id: 'kq_it1',  name: '리노반도체',       ticker: '058470', market: 'KOSDAQ', sector: 'IT',             basePrice: 185000, vol: 0.042, rateSens: -0.8, fxSens: 0.4 },
      { id: 'kq_it2',  name: 'HPSP테크',         ticker: '403870', market: 'KOSDAQ', sector: 'IT',             basePrice: 34500,  vol: 0.048, rateSens: -0.9, fxSens: 0.4 },
      { id: 'kq_ai1',  name: '레인보우로보틱스', ticker: '277810', market: 'KOSDAQ', sector: 'AI',             basePrice: 172000, vol: 0.055, rateSens: -1.0, fxSens: 0.3 },
      { id: 'kq_ai2',  name: '루닛AI의료',       ticker: '328130', market: 'KOSDAQ', sector: 'AI',             basePrice: 58000,  vol: 0.058, rateSens: -1.0, fxSens: 0.4 },
      { id: 'kq_bio1', name: '알테오젠바이오',   ticker: '196170', market: 'KOSDAQ', sector: 'BIO',            basePrice: 315000, vol: 0.054, rateSens: -0.9, fxSens: 0.5 },
      { id: 'kq_bio2', name: 'HLB생명과학',      ticker: '028300', market: 'KOSDAQ', sector: 'BIO',            basePrice: 74000,  vol: 0.062, rateSens: -0.9, fxSens: 0.4 },
      { id: 'kq_aut1', name: '성우하이텍',       ticker: '015750', market: 'KOSDAQ', sector: 'AUTO',           basePrice: 9200,   vol: 0.032, rateSens: -0.4, fxSens: 0.5 },
      { id: 'kq_aut2', name: '서진오토모티브',   ticker: '122690', market: 'KOSDAQ', sector: 'AUTO',           basePrice: 14800,  vol: 0.036, rateSens: -0.4, fxSens: 0.5 },
      { id: 'kq_eng1', name: '비나텍수소',       ticker: '126340', market: 'KOSDAQ', sector: 'ENERGY',         basePrice: 46500,  vol: 0.045, rateSens: -0.5, fxSens: 0.4 },
      { id: 'kq_eng2', name: '대명에너지',       ticker: '389260', market: 'KOSDAQ', sector: 'ENERGY',         basePrice: 18400,  vol: 0.041, rateSens: -0.5, fxSens: 0.3 },
      { id: 'kq_chm1', name: '에코프로비엠',     ticker: '247540', market: 'KOSDAQ', sector: 'CHEM',           basePrice: 148000, vol: 0.052, rateSens: -0.8, fxSens: 0.5 },
      { id: 'kq_chm2', name: '엔켐전해액',       ticker: '348370', market: 'KOSDAQ', sector: 'CHEM',           basePrice: 162000, vol: 0.058, rateSens: -0.8, fxSens: 0.5 },
      { id: 'kq_stl1', name: '태광밴드',         ticker: '023160', market: 'KOSDAQ', sector: 'STEEL',          basePrice: 19800,  vol: 0.034, rateSens: -0.3, fxSens: 0.4 },
      { id: 'kq_stl2', name: '성광벤드중공',     ticker: '014620', market: 'KOSDAQ', sector: 'STEEL',          basePrice: 17400,  vol: 0.033, rateSens: -0.3, fxSens: 0.4 },
      { id: 'kq_fin1', name: '우리기술투자',     ticker: '041190', market: 'KOSDAQ', sector: 'FIN',            basePrice: 8900,   vol: 0.046, rateSens: 0.4,  fxSens: 0.2 },
      { id: 'kq_fin2', name: '에이티넘인베스트', ticker: '021080', market: 'KOSDAQ', sector: 'FIN',            basePrice: 3650,   vol: 0.042, rateSens: 0.3,  fxSens: 0.2 },
      { id: 'kq_med1', name: '스튜디오드래곤',   ticker: '253450', market: 'KOSDAQ', sector: 'MEDIA',          basePrice: 44500,  vol: 0.038, rateSens: -0.5, fxSens: 0.3 },
      { id: 'kq_med2', name: 'SM엔터테인',       ticker: '041510', market: 'KOSDAQ', sector: 'MEDIA',          basePrice: 86000,  vol: 0.040, rateSens: -0.5, fxSens: 0.4 },
      { id: 'kq_con1', name: '하림식품',         ticker: '136480', market: 'KOSDAQ', sector: 'CONSUMER',       basePrice: 3400,   vol: 0.025, rateSens: -0.2, fxSens: 0.2 },
      { id: 'kq_con2', name: '매일유업',         ticker: '267980', market: 'KOSDAQ', sector: 'CONSUMER',       basePrice: 38500,  vol: 0.021, rateSens: -0.2, fxSens: 0.2 },
      { id: 'kq_inf1', name: '제룡전기인프라',   ticker: '033100', market: 'KOSDAQ', sector: 'INFRA',          basePrice: 48500,  vol: 0.044, rateSens: -0.4, fxSens: 0.4 },
      { id: 'kq_inf2', name: '케이엠더블유망',   ticker: '032500', market: 'KOSDAQ', sector: 'INFRA',          basePrice: 12400,  vol: 0.039, rateSens: -0.5, fxSens: 0.3 },
      { id: 'kq_ret1', name: '파라다이스카지노', ticker: '034230', market: 'KOSDAQ', sector: 'RETAIL',         basePrice: 13200,  vol: 0.032, rateSens: -0.3, fxSens: 0.4 },
      { id: 'kq_ret2', name: '실리콘투뷰티',     ticker: '257720', market: 'KOSDAQ', sector: 'RETAIL',         basePrice: 36800,  vol: 0.049, rateSens: -0.4, fxSens: 0.5 },
      { id: 'kq_met1', name: '코스닥타키온',     ticker: 'TACHQ',  market: 'KOSDAQ', sector: 'METAPHYSICS',    basePrice: 41000,  vol: 0.068, rateSens: -0.9, fxSens: 0.3 },
      { id: 'kq_met2', name: '아스트랄양자',     ticker: 'ASTRQ',  market: 'KOSDAQ', sector: 'METAPHYSICS',    basePrice: 53000,  vol: 0.072, rateSens: -0.9, fxSens: 0.4 },
      { id: 'kq_d2d1', name: '버튜버엔터',       ticker: 'VTUBQ',  market: 'KOSDAQ', sector: 'DATING_2D',      basePrice: 29500,  vol: 0.069, rateSens: -0.7, fxSens: 0.3 },
      { id: 'kq_d2d2', name: '모에메타버스',     ticker: 'MOEMQ',  market: 'KOSDAQ', sector: 'DATING_2D',      basePrice: 44000,  vol: 0.074, rateSens: -0.8, fxSens: 0.4 },
      { id: 'kq_is1',  name: '이노스페이스광물', ticker: '462350', market: 'KOSDAQ', sector: 'INTERSTELLAR',   basePrice: 32800,  vol: 0.085, rateSens: -0.8, fxSens: 0.4 },
      { id: 'kq_is2',  name: '컨텍성간관제',     ticker: '451760', market: 'KOSDAQ', sector: 'INTERSTELLAR',   basePrice: 19600,  vol: 0.082, rateSens: -0.8, fxSens: 0.4 },
      { id: 'kq_sb1',  name: '아차원택배벤처',   ticker: 'SUBXQ',  market: 'KOSDAQ', sector: 'SUBSPACE_TRADE', basePrice: 27400,  vol: 0.086, rateSens: -0.7, fxSens: 0.5 },
      { id: 'kq_sb2',  name: '포털물류코스닥',   ticker: 'PRTLQ',  market: 'KOSDAQ', sector: 'SUBSPACE_TRADE', basePrice: 38900,  vol: 0.089, rateSens: -0.8, fxSens: 0.5 },

      // 21. 🇪🇺 유럽 시장 (EUR: 16개 전 섹터 × 2종목 = 32종목)
      { id: 'eu_it1',  name: 'ASML 홀딩스',      ticker: 'ASML.E', market: 'EUR',    sector: 'IT',             basePrice: 980000, vol: 0.036, rateSens: -0.8, fxSens: 0.8 },
      { id: 'eu_it2',  name: 'SAP 엔터프라이즈', ticker: 'SAP.E',  market: 'EUR',    sector: 'IT',             basePrice: 310000, vol: 0.025, rateSens: -0.6, fxSens: 0.7 },
      { id: 'eu_ai1',  name: '미스트랄 AI 유럽', ticker: 'MIST.E', market: 'EUR',    sector: 'AI',             basePrice: 142000, vol: 0.052, rateSens: -0.9, fxSens: 0.7 },
      { id: 'eu_ai2',  name: '지멘스로보틱스',   ticker: 'SIE.E',  market: 'EUR',    sector: 'AI',             basePrice: 265000, vol: 0.030, rateSens: -0.6, fxSens: 0.7 },
      { id: 'eu_bio1', name: '노보 노디스크',    ticker: 'NOVO.E', market: 'EUR',    sector: 'BIO',            basePrice: 215000, vol: 0.034, rateSens: -0.5, fxSens: 0.8 },
      { id: 'eu_bio2', name: '로슈 파마',        ticker: 'ROG.E',  market: 'EUR',    sector: 'BIO',            basePrice: 375000, vol: 0.024, rateSens: -0.4, fxSens: 0.7 },
      { id: 'eu_aut1', name: '페라리 S.p.A.',    ticker: 'RACE.E', market: 'EUR',    sector: 'AUTO',           basePrice: 610000, vol: 0.029, rateSens: -0.4, fxSens: 0.8 },
      { id: 'eu_aut2', name: '폭스바겐 그룹',    ticker: 'VOW.E',  market: 'EUR',    sector: 'AUTO',           basePrice: 138000, vol: 0.028, rateSens: -0.4, fxSens: 0.6 },
      { id: 'eu_eng1', name: '쉘 (Shell)',       ticker: 'SHEL.E', market: 'EUR',    sector: 'ENERGY',         basePrice: 48500,  vol: 0.023, rateSens: 0.2,  fxSens: 0.7 },
      { id: 'eu_eng2', name: '토탈에너지스',     ticker: 'TTE.E',  market: 'EUR',    sector: 'ENERGY',         basePrice: 89000,  vol: 0.024, rateSens: 0.2,  fxSens: 0.7 },
      { id: 'eu_chm1', name: '바스프(BASF)',     ticker: 'BAS.E',  market: 'EUR',    sector: 'CHEM',           basePrice: 67000,  vol: 0.027, rateSens: -0.4, fxSens: 0.6 },
      { id: 'eu_chm2', name: '유미코어 전지',    ticker: 'UMI.E',  market: 'EUR',    sector: 'CHEM',           basePrice: 24500,  vol: 0.039, rateSens: -0.6, fxSens: 0.6 },
      { id: 'eu_stl1', name: '아르셀로미탈',     ticker: 'MT.E',   market: 'EUR',    sector: 'STEEL',          basePrice: 36000,  vol: 0.031, rateSens: -0.3, fxSens: 0.6 },
      { id: 'eu_stl2', name: '라인메탈 방산',    ticker: 'RHM.E',  market: 'EUR',    sector: 'STEEL',          basePrice: 840000, vol: 0.044, rateSens: -0.2, fxSens: 0.7 },
      { id: 'eu_fin1', name: '알리안츠 금융',    ticker: 'ALV.E',  market: 'EUR',    sector: 'FIN',            basePrice: 410000, vol: 0.021, rateSens: 0.6,  fxSens: 0.6 },
      { id: 'eu_fin2', name: 'HSBC 유럽',        ticker: 'HSBA.E', market: 'EUR',    sector: 'FIN',            basePrice: 12800,  vol: 0.022, rateSens: 0.6,  fxSens: 0.6 },
      { id: 'eu_med1', name: '스포티파이 유럽',  ticker: 'SPOT.E', market: 'EUR',    sector: 'MEDIA',          basePrice: 540000, vol: 0.041, rateSens: -0.7, fxSens: 0.8 },
      { id: 'eu_med2', name: '유비소프트',       ticker: 'UBI.E',  market: 'EUR',    sector: 'MEDIA',          basePrice: 21500,  vol: 0.045, rateSens: -0.5, fxSens: 0.6 },
      { id: 'eu_con1', name: '네슬레(Nestle)',   ticker: 'NESN.E', market: 'EUR',    sector: 'CONSUMER',       basePrice: 126000, vol: 0.016, rateSens: -0.2, fxSens: 0.6 },
      { id: 'eu_con2', name: '유니레버',         ticker: 'ULVR.E', market: 'EUR',    sector: 'CONSUMER',       basePrice: 74000,  vol: 0.017, rateSens: -0.2, fxSens: 0.6 },
      { id: 'eu_inf1', name: '이베르드롤라전력', ticker: 'IBE.E',  market: 'EUR',    sector: 'INFRA',          basePrice: 20500,  vol: 0.019, rateSens: -0.4, fxSens: 0.5 },
      { id: 'eu_inf2', name: '빈치(VINCI)건설',  ticker: 'DG.E',   market: 'EUR',    sector: 'INFRA',          basePrice: 158000, vol: 0.021, rateSens: -0.4, fxSens: 0.6 },
      { id: 'eu_ret1', name: 'LVMH 루이비통',    ticker: 'MC.E',   market: 'EUR',    sector: 'RETAIL',         basePrice: 920000, vol: 0.028, rateSens: -0.4, fxSens: 0.8 },
      { id: 'eu_ret2', name: '에르메스 인터',    ticker: 'RMS.E',  market: 'EUR',    sector: 'RETAIL',         basePrice: 3150000,vol: 0.026, rateSens: -0.3, fxSens: 0.8 },
      { id: 'eu_met1', name: 'CERN 양자물리',    ticker: 'CERN.E', market: 'EUR',    sector: 'METAPHYSICS',    basePrice: 245000, vol: 0.062, rateSens: -0.8, fxSens: 0.7 },
      { id: 'eu_met2', name: '제네바 에테르',    ticker: 'AETH.E', market: 'EUR',    sector: 'METAPHYSICS',    basePrice: 185000, vol: 0.065, rateSens: -0.8, fxSens: 0.7 },
      { id: 'eu_d2d1', name: '파리 홀로로맨스',  ticker: 'AMOR.E', market: 'EUR',    sector: 'DATING_2D',      basePrice: 118000, vol: 0.064, rateSens: -0.7, fxSens: 0.7 },
      { id: 'eu_d2d2', name: '베를린 2D스튜디오',ticker: 'BER2.E', market: 'EUR',    sector: 'DATING_2D',      basePrice: 92000,  vol: 0.068, rateSens: -0.7, fxSens: 0.6 },
      { id: 'eu_is1',  name: '아리안성간운송',   ticker: 'ARIE.E', market: 'EUR',    sector: 'INTERSTELLAR',   basePrice: 275000, vol: 0.079, rateSens: -0.7, fxSens: 0.7 },
      { id: 'eu_is2',  name: 'ESA 궤도광물',     ticker: 'ESAM.E', market: 'EUR',    sector: 'INTERSTELLAR',   basePrice: 198000, vol: 0.083, rateSens: -0.8, fxSens: 0.7 },
      { id: 'eu_sb1',  name: '유로차원관세청',   ticker: 'EUDS.E', market: 'EUR',    sector: 'SUBSPACE_TRADE', basePrice: 164000, vol: 0.081, rateSens: -0.7, fxSens: 0.7 },
      { id: 'eu_sb2',  name: '알프스웜홀물산',   ticker: 'ALPW.E', market: 'EUR',    sector: 'SUBSPACE_TRADE', basePrice: 228000, vol: 0.085, rateSens: -0.7, fxSens: 0.7 },

      // 17. 🪙 코인 시장 (CRYPTO)
      { id: 'cr1', name: '비트코인 (BTC)',        ticker: 'BTC',  market: 'CRYPTO', sector: 'CRYPTO_ASSET', basePriceUsd: 96000, vol: 0.052, rateSens: -1.1, fxSens: 0.9 },
      { id: 'cr2', name: '이더리움 (ETH)',        ticker: 'ETH',  market: 'CRYPTO', sector: 'CRYPTO_ASSET', basePriceUsd: 3800,  vol: 0.060, rateSens: -1.2, fxSens: 0.9 },
      { id: 'cr3', name: '솔라나 (SOL)',          ticker: 'SOL',  market: 'CRYPTO', sector: 'CRYPTO_ASSET', basePriceUsd: 245,   vol: 0.075, rateSens: -1.3, fxSens: 0.9 },
      { id: 'cr4', name: '리플 (XRP)',            ticker: 'XRP',  market: 'CRYPTO', sector: 'CRYPTO_ASSET', basePrice: 3200,     vol: 0.072, rateSens: -0.9, fxSens: 0.6 },
      { id: 'cr5', name: '도지코인 (DOGE)',       ticker: 'DOGE', market: 'CRYPTO', sector: 'CRYPTO_ASSET', basePrice: 600,      vol: 0.095, rateSens: -0.8, fxSens: 0.5 },

      // 18. 🌾 농산물 섹터 (AGRI)
      { id: 'ag1',  name: '국제 소맥 (밀)',        ticker: 'WHEAT',     market: 'AGRI', sector: 'AGRI_ASSET', agriGroup: 'GRAIN',     basePrice: 14500,  vol: 0.045, rateSens: -0.2, fxSens: 0.6 },
      { id: 'ag2',  name: '옥수수 선물',           ticker: 'CORN',      market: 'AGRI', sector: 'AGRI_ASSET', agriGroup: 'GRAIN',     basePrice: 11200,  vol: 0.042, rateSens: -0.2, fxSens: 0.6 },
      { id: 'ag3',  name: '대두 (콩) 선물',        ticker: 'SOY',       market: 'AGRI', sector: 'AGRI_ASSET', agriGroup: 'GRAIN',     basePrice: 18400,  vol: 0.040, rateSens: -0.2, fxSens: 0.6 },
      { id: 'ag4',  name: '아라비카 커피',         ticker: 'COFFEE',    market: 'AGRI', sector: 'AGRI_ASSET', agriGroup: 'TROPICAL',  basePrice: 32000,  vol: 0.055, rateSens: -0.3, fxSens: 0.7 },
      { id: 'ag5',  name: '코코아 선물',           ticker: 'COCOA',     market: 'AGRI', sector: 'AGRI_ASSET', agriGroup: 'TROPICAL',  basePrice: 48500,  vol: 0.060, rateSens: -0.3, fxSens: 0.7 },
      { id: 'ag6',  name: '배양육·스마트작물',     ticker: 'BIOFOOD',   market: 'AGRI', sector: 'AGRI_ASSET', agriGroup: 'BIO',       basePrice: 26000,  vol: 0.058, rateSens: -0.5, fxSens: 0.5 },
      { id: 'ag7',  name: '쌀 (국제 미곡)',        ticker: 'RICE',      market: 'AGRI', sector: 'AGRI_ASSET', agriGroup: 'GRAIN',     basePrice: 16200,  vol: 0.038, rateSens: -0.1, fxSens: 0.5 },
      { id: 'ag8',  name: '원당 (설탕) 선물',      ticker: 'SUGAR',     market: 'AGRI', sector: 'AGRI_ASSET', agriGroup: 'TROPICAL',  basePrice: 13800,  vol: 0.048, rateSens: -0.2, fxSens: 0.6 },
      { id: 'ag9',  name: '원면 (면화) 선물',      ticker: 'COTTON',    market: 'AGRI', sector: 'AGRI_ASSET', agriGroup: 'TROPICAL',  basePrice: 21500,  vol: 0.046, rateSens: -0.2, fxSens: 0.6 },
      { id: 'ag10', name: '프리미엄 포도·와인원액', ticker: 'GRAPE',    market: 'AGRI', sector: 'AGRI_ASSET', agriGroup: 'SPECIALTY', basePrice: 38000,  vol: 0.050, rateSens: -0.3, fxSens: 0.5 },
      { id: 'ag11', name: '고려 홍삼·약용작물',   ticker: 'GINSENG',   market: 'AGRI', sector: 'AGRI_ASSET', agriGroup: 'SPECIALTY', basePrice: 54000,  vol: 0.052, rateSens: -0.2, fxSens: 0.4 },
      { id: 'ag12', name: '화이트 트러플·샤프란', ticker: 'TRUFFLE',   market: 'AGRI', sector: 'AGRI_ASSET', agriGroup: 'SPECIALTY', basePrice: 88000,  vol: 0.068, rateSens: -0.3, fxSens: 0.5 },
      { id: 'ag13', name: '보리·귀리 선물',        ticker: 'BARLEY',    market: 'AGRI', sector: 'AGRI_ASSET', agriGroup: 'GRAIN',     basePrice: 12400,  vol: 0.041, rateSens: -0.2, fxSens: 0.5 },
      { id: 'ag14', name: '카놀라·팜유 선물',      ticker: 'PALMOIL',   market: 'AGRI', sector: 'AGRI_ASSET', agriGroup: 'TROPICAL',  basePrice: 23800,  vol: 0.049, rateSens: -0.2, fxSens: 0.6 },
      { id: 'ag15', name: '올리브유 원액',         ticker: 'OLIVE',     market: 'AGRI', sector: 'AGRI_ASSET', agriGroup: 'SPECIALTY', basePrice: 36500,  vol: 0.051, rateSens: -0.2, fxSens: 0.5 },
      { id: 'ag16', name: '천연고무 선물',         ticker: 'RUBBER',    market: 'AGRI', sector: 'AGRI_ASSET', agriGroup: 'TROPICAL',  basePrice: 28000,  vol: 0.047, rateSens: -0.3, fxSens: 0.6 },
      { id: 'ag17', name: '아몬드·피스타치오',     ticker: 'ALMOND',    market: 'AGRI', sector: 'AGRI_ASSET', agriGroup: 'SPECIALTY', basePrice: 31000,  vol: 0.044, rateSens: -0.2, fxSens: 0.5 },
      { id: 'ag18', name: '바닐라 빈 (천연)',      ticker: 'VANILLA',   market: 'AGRI', sector: 'AGRI_ASSET', agriGroup: 'TROPICAL',  basePrice: 74000,  vol: 0.064, rateSens: -0.3, fxSens: 0.6 },
      { id: 'ag19', name: '프리미엄 녹차·말차',    ticker: 'MATCHA',    market: 'AGRI', sector: 'AGRI_ASSET', agriGroup: 'SPECIALTY', basePrice: 41000,  vol: 0.048, rateSens: -0.2, fxSens: 0.4 },
      { id: 'ag20', name: '아보카도·망고 선물',    ticker: 'AVOCADO',   market: 'AGRI', sector: 'AGRI_ASSET', agriGroup: 'TROPICAL',  basePrice: 24500,  vol: 0.053, rateSens: -0.2, fxSens: 0.6 },
      { id: 'ag21', name: '제주 감귤·한라봉',      ticker: 'CITRUS',    market: 'AGRI', sector: 'AGRI_ASSET', agriGroup: 'SPECIALTY', basePrice: 19800,  vol: 0.043, rateSens: -0.1, fxSens: 0.4 },
      { id: 'ag22', name: '메이플 시럽·벌꿀',      ticker: 'HONEY',     market: 'AGRI', sector: 'AGRI_ASSET', agriGroup: 'SPECIALTY', basePrice: 29500,  vol: 0.045, rateSens: -0.2, fxSens: 0.4 },
      { id: 'ag23', name: '우주 수경 스피루리나',  ticker: 'SPIRULINA', market: 'AGRI', sector: 'AGRI_ASSET', agriGroup: 'BIO',       basePrice: 62000,  vol: 0.066, rateSens: -0.4, fxSens: 0.5 },
      { id: 'ag24', name: '황금 송이버섯',         ticker: 'MATSUTAKE', market: 'AGRI', sector: 'AGRI_ASSET', agriGroup: 'SPECIALTY', basePrice: 115000, vol: 0.072, rateSens: -0.3, fxSens: 0.4 }
    ];

    const MA_SYNERGY_PAIRS = new Set([
      'AI|IT', 'IT|AI', 'AUTO|CHEM', 'CHEM|AUTO', 'ENERGY|STEEL', 'STEEL|ENERGY',
      'MEDIA|DATING_2D', 'DATING_2D|MEDIA', 'BIO|CONSUMER', 'CONSUMER|BIO',
      'FIN|RETAIL', 'RETAIL|FIN', 'INFRA|ENERGY', 'ENERGY|INFRA',
      'INTERSTELLAR|SUBSPACE_TRADE', 'SUBSPACE_TRADE|INTERSTELLAR'
    ]);

