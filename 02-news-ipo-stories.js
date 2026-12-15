    // ==========================================
    // 2-B. Slot-Based Combinational News & Chained Storylines
    // ==========================================
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
    const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
    const MAX_STOCKS = 300;
    const isDelistableMarket = (market) => !['COMMODITY', 'FX', 'AGRI'].includes(market);

    function roundAssetPrice(val, fallback = 1000, minFloor = 10) {
      if (!Number.isFinite(val) || val <= 0) return Math.max(minFloor, fallback);
      if (val < 1000) return Math.max(minFloor, Math.round(val));
      if (val < 10000) return Math.round(val / 10) * 10;
      if (val < 1000000) return Math.round(val / 100) * 100;
      return Math.round(val);
    }

    const IPO_MARKETS = ['KOSPI', 'KOSDAQ', 'NASDAQ', 'NYSE', 'TSE', 'SSE', 'EUR', 'CRYPTO'];
    const IPO_SECTOR_SLOTS = {
      IT:             { prefixes: ['네오', '하이퍼', '코어', '넥스트', '프라임', '오픈', '클라우드', '실리콘'], cores: ['반도체', '칩셋', '클라우드', '네트웍스', '시스템즈', '파운드리', '디바이스'], suffixes: ['테크', '랩스', '솔루션', '홀딩스', '전자'] },
      AI:             { prefixes: ['딥', '뉴럴', '오토', '센스', '에이전트', '코그니', '매트릭스', '알파'], cores: ['인텔리전스', '로보틱스', '비전', '뉴로', '생성AI', '인지', '추론'], suffixes: ['AI', '랩스', '로보틱스', '시스템즈', '테크'] },
      BIO:            { prefixes: ['셀', '진', '라이프', '메디', '헬스', '노바', '큐어', '제노'], cores: ['바이오', '파마', '게놈', '테라퓨틱스', '신약', '사이언스', '줄기세포'], suffixes: ['제약', '바이오', '랩스', '헬스케어', '메드'] },
      AUTO:           { prefixes: ['모빌', '볼트', '에어로', '드라이브', '퓨처', '하이브리드', '스피드'], cores: ['모터스', '모빌리티', '전장', '자율주행', '파워트레인', '배터리'], suffixes: ['모터스', '오토', '모빌리티', '테크', '산업'] },
      FIN:            { prefixes: ['퍼스트', '글로벌', '프라임', '에셋', '트러스트', '시그니처', '유니온'], cores: ['캐피탈', '벤처스', '금융', '인베스트', '자산운용', '핀테크', '페이'], suffixes: ['금융', '홀딩스', '파트너스', '증권', '캐피탈'] },
      ENERGY:         { prefixes: ['솔라', '그린', '퓨전', '터보', '테라', '블루', '클린'], cores: ['에너지', '파워', '수소', '원자력', '그리드', '배터리', '발전'], suffixes: ['에너지', '파워', '솔루션', '중공업', '이노베이션'] },
      CHEM:           { prefixes: ['에코', '나노', '폴리', '크리스탈', '퓨어', '멀티', '어드밴스드'], cores: ['케미칼', '소재', '양극재', '실리콘', '배터리', '신소재'], suffixes: ['화학', '머티리얼즈', '첨단소재', '테크', '산업'] },
      STEEL:          { prefixes: ['타이탄', '대양', '한성', '대한', '글로벌', '유니'], cores: ['제철', '특수강', '조선', '중공업', '합금', '플랜트'], suffixes: ['스틸', '중공업', '산업', '엔지니어링', '조선'] },
      MEDIA:          { prefixes: ['스튜디오', '픽셀', '스타', '드림', '웨이브', '아크', '플레이'], cores: ['엔터', '게임즈', '미디어', '콘텐츠', '웹툰', '버추얼'], suffixes: ['엔터테인먼트', '스튜디오', '게임즈', '미디어', '인터랙티브'] },
      RETAIL:         { prefixes: ['로켓', '스마일', '원데이', '데일리', '메가', '프레시', '커넥트'], cores: ['커머스', '리테일', '마켓', '물류', '유통', '플랫폼'], suffixes: ['커머스', '리테일', '스토어', '로지스', '홀딩스'] },
      CONSUMER:       { prefixes: ['퓨어', '골든', '해피', '네이처', '로얄', '모던', '오가닉'], cores: ['푸드', '뷰티', '코스메틱', '라이프', '리빙', '음료'], suffixes: ['푸드', '코스메틱', '생활건강', '브랜드', '인터내셔널'] },
      INFRA:          { prefixes: ['메트로', '스카이', '그랜드', '스마트', '브릿지', '아틀라스'], cores: ['건설', '인프라', '도시개발', '항만', '철도', '통신망'], suffixes: ['건설', '엔지니어링', '인프라', '개발', '네트워크'] },
      METAPHYSICS:    { prefixes: ['아스트랄', '제3의눈', '도교', '카르마', '에테르', '만다라'], cores: ['기공', '명상', '타로', '초감각', '운명학', '부적'], suffixes: ['연구소', '홀딩스', '아카데미', '그룹', '테크'] },
      DATING_2D:      { prefixes: ['모에', '러브', '하트', '스타라이트', '미소녀', '드림'], cores: ['버튜버', '아바타', '연애시뮬', '아이돌', '메이드', '오시'], suffixes: ['프로덕션', '스튜디오', '코퍼레이션', '랩스', '엔터'] },
      INTERSTELLAR:   { prefixes: ['스타', '오비탈', '갈락틱', '워프', '보이저', '코스모'], cores: ['성간항법', '다이슨스피어', '테라포밍', '추진체', '우주정거장'], suffixes: ['에어로스페이스', '코퍼레이션', '인더스트리', '랩스'] },
      SUBSPACE_TRADE: { prefixes: ['아공간', '웜홀', '디멘션', '타키온', '하이퍼루프', '크로노'], cores: ['차원무역', '초광속물류', '양자전송', '성계관세', '성간상단'], suffixes: ['트레이딩', '물류', '네트웍스', '길드', '홀딩스'] }
    };

    function generateIpoStock() {
      const existingNames = new Set(state.stocks.map(s => s.name));
      const existingTickers = new Set(state.stocks.map(s => s.ticker));
      const year = state.date instanceof Date ? state.date.getFullYear() : 2026;
      const eraPrefixes = year >= 2200 ? ['아광속', '성간', '초차원'] : (year >= 2100 ? ['궤도', '오비탈', '핵융합'] : []);

      const market = pick(IPO_MARKETS);
      let sectorPool = Object.keys(IPO_SECTOR_SLOTS);
      if (market === 'CRYPTO') sectorPool = ['AI', 'IT', 'FIN', 'MEDIA', 'METAPHYSICS', 'SUBSPACE_TRADE'];
      const sector = pick(sectorPool);
      const slot = IPO_SECTOR_SLOTS[sector] || IPO_SECTOR_SLOTS.IT;

      let name = '';
      for (let attempt = 0; attempt < 25; attempt++) {
        const prePool = eraPrefixes.length > 0 && Math.random() < 0.35 ? eraPrefixes : slot.prefixes;
        const p1 = pick(prePool);
        const c1 = pick(slot.cores);
        const s1 = pick(slot.suffixes);
        const candidate = market === 'CRYPTO'
          ? `${p1}${c1} 코인`
          : (p1 === c1 ? `${p1} ${s1}` : `${p1}${c1} ${s1}`);
        if (!existingNames.has(candidate)) {
          name = candidate;
          break;
        }
      }
      if (!name) name = `${pick(slot.prefixes)}${pick(slot.cores)} #${randInt(100, 999)}`;

      let ticker = '';
      const alpha = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
      for (let attempt = 0; attempt < 40; attempt++) {
        let cand = '';
        if (market === 'KOSPI' || market === 'KOSDAQ') {
          cand = String(randInt(100000, 999999));
        } else if (market === 'TSE') {
          cand = `${randInt(1000, 9999)}.T`;
        } else if (market === 'SSE') {
          cand = `${randInt(1000, 9999)}.S`;
        } else if (market === 'EUR') {
          cand = `${alpha[randInt(0,25)]}${alpha[randInt(0,25)]}${alpha[randInt(0,25)]}${alpha[randInt(0,25)]}.E`;
        } else {
          cand = `${alpha[randInt(0,25)]}${alpha[randInt(0,25)]}${alpha[randInt(0,25)]}${Math.random() < 0.6 ? alpha[randInt(0,25)] : ''}`;
        }
        if (!existingTickers.has(cand)) {
          ticker = cand;
          break;
        }
      }
      if (!ticker) ticker = `IPO${randInt(1000, 9999)}`;

      const basePrice = market === 'CRYPTO'
        ? randInt(800, 45000)
        : (market === 'KOSDAQ' ? randInt(5000, 85000) : randInt(15000, 280000));
      const roundedBase = roundAssetPrice(basePrice, 10000, 100);
      const totalShares = market === 'CRYPTO'
        ? randInt(10, 500) * 1e6
        : randInt(5, 120) * 1e6;
      const vol = market === 'CRYPTO' ? 0.085 : (market === 'KOSDAQ' ? 0.052 : 0.042);

      const initRev = Math.max(1000000, Math.round(roundedBase * totalShares * (0.004 + Math.random() * 0.004)));
      const initCorpCash = Math.round(initRev * (2 + Math.random() * 4));

      return {
        id: `ipo_${state.day}_${Math.floor(Math.random() * 100000)}`,
        ticker,
        name,
        market,
        sector,
        basePrice: roundedBase,
        price: roundedBase,
        prevPrice: roundedBase,
        history: [roundedBase],
        totalShares,
        monthlyRev: initRev,
        corpCash: initCorpCash,
        synergyBonus: 0,
        mergedCount: 0,
        vol,
        rateSens: +(Math.random() * 1.4 - 0.7).toFixed(2),
        fxSens: +(Math.random() * 1.2 - 0.4).toFixed(2),
        flash: 'up',
        isIpo: true,
        ipoDay: state.day,
        delistWarning: false
      };
    }

    const MACRO_SLOTS = {
      banks: ['미 연준(Fed)', '한국은행 금융통화위원회', '유럽중앙은행(ECB)', '글로벌 주요 중앙은행'],
      triggers: ['근원 물가(CPI) 둔화', '고용 지표 예상치 하회', '경기 침체 선제 대응', '소비 지표 안정세'],
      hawkTriggers: ['인플레이션 재점화 우려', '임금·서비스 물가 강세', '원자재 가격 급등 압력', '과열된 유동성 회수 필요성'],
      fxUpReasons: ['미 국채 금리 급등', '지정학적 리스크 확대', '글로벌 달러 강세 흐름', '외국인 자금 일시 이탈'],
      fxDownReasons: ['무역수지 대규모 흑자', '외국인 순매수 유입', '미 달러화 약세 전환', '신흥국 투자심리 회복']
    };

    const SECTOR_SLOTS = {
      AGRI_ASSET: {
        regions: ['미 중서부 곡창지대', '브라질·남미 농장벨트', '동남아·인도 몬순권', '유럽 지중해 산지'],
        goodEvents: ['이상기후 엘니뇨·가뭄 심화로 글로벌 작물 수급 비상', '신흥국 식량 비축 확대 및 바이오연료 수요 급증', '물류 병목 및 비료가 상승으로 농산물 전반 강세'],
        badEvents: ['전 세계 유례없는 대풍작으로 곡물·작물 재고 급증', '글로벌 물류 정상화 및 경작 면적 확대로 공급 과잉', '이상 저온 해소로 주요 농산물 수확량 전망치 대폭 상향']
      },
      IT: {
        regions: ['북미 빅테크', '글로벌 클라우드 3사', '유럽·일본 데이터센터', '국내외 반도체 연합', '대만 파운드리 협회', '실리콘밸리 칩셋 컨소시엄'],
        goodEvents: [
          '차세대 AI 가속기 발주 확대', '고대역폭 메모리(HBM) 공급 부족 심화', '온디바이스 IT 교체 주기 도래', '클라우드 설비투자(CAPEX) 상향',
          '2나노 초미세 공정 수율 조기 안정화', '글로벌 서버용 D램 고정거래가격 급등', '차세대 유리기판·첨단 패키징 대량 수주', '기업용 AI PC·모바일 교체 수요 폭발'
        ],
        badEvents: [
          '스마트폰·PC 출하량 전망 하향', '반도체 유통 재고 누적 경고', '빅테크 설비투자 속도 조절론', '주요국 기술 수출 규제 강화',
          '파운드리 가동률 하락 및 단가 인하 압박', '글로벌 데이터센터 증설 프로젝트 일부 연기', '차세대 공정 수율 지연에 따른 납기 차질', '메모리 현물가격 단기 하락 전환'
        ]
      },
      AI: {
        regions: ['실리콘밸리 AI 진영', '글로벌 제조 자동화 업계', '국내외 휴머노이드 연합', '방산·물류 로보틱스 시장', '오픈소스 AI 연맹', '국제 로보틱스 포럼'],
        goodEvents: [
          '범용 AI 에이전트 상용화 폭발', '스마트팩토리 휴머노이드 대량 도입', '자율주행·로봇 규제 대폭 완화', '글로벌 AI 인프라 100조 투자 발표',
          '초저전력 추론 전용 모델 아키텍처 돌파', '의료·물류 현장 이족보행 로봇 10만 대 수주', '주요국 국가 AI 슈퍼컴퓨팅 센터 발주', '엔터프라이즈 AI 구독 매출 전년비 3배 급증'
        ],
        badEvents: [
          'AI 수익성 거품 논란 재점화', '고성능 GPU 전력난 및 규제 강화', '로봇 산업 안전 인증 지연', '핵심 AI 인재 유출 및 개발 지연',
          'AI 학습 데이터 저작권 집단 소송 확산', '자율로봇 현장 오작동 이슈로 리콜 논의', '주요국 AI 기본법 고강도 제재 조항 통과', '클라우드 추론 단가 급락에 따른 마진 경쟁'
        ]
      },
      BIO: {
        regions: ['미국 FDA', '유럽 의약품청(EMA)', '글로벌 빅파마', '국제 종양학회', '세계보건기구(WHO)', '글로벌 바이오텍 협회'],
        goodEvents: [
          '차세대 바이오시밀러 시장 개화', '비만·대사질환 치료제 수요 폭증', '글로벌 기술수출(L/O) 계약 러시', '신약 패스트트랙 심사 지정 확대',
          'ADC 항암제 임상 3상 1차 평가지표 충족', '글로벌 CDMO 대형 위탁생산 장기 계약 체결', '알츠하이머·희귀질환 신약 품목허가 획득', '빅파마의 대규모 바이오텍 M&A 랠리'
        ],
        badEvents: [
          '신약 임상 가이드라인 대폭 강화', '글로벌 약가 인하 압박 본격화', '바이오텍 자금 조달 경색 우려', '경쟁 약물 출시로 점유율 잠식 우려',
          '핵심 파이프라인 글로벌 임상 3상 중단 권고', 'FDA 품목허가 보완요구서(CRL) 수령 쇼크', '바이오시밀러 단가 경쟁 심화로 수익성 둔화', '특허 만료 임박에 따른 오리지널 매출 감소'
        ]
      },
      AUTO: {
        regions: ['북미·유럽 전기차 시장', '글로벌 완성차 협회', '국내외 모빌리티 업계', '자율주행 규제 당국', '글로벌 전장부품 연합', '신흥국 모빌리티 시장'],
        goodEvents: [
          '하이브리드·차세대 전기차 판매 신기록', '완전 자율주행 상용화 승인 임박', '글로벌 자동차 관세 불확실성 해소', '친환경차 보조금 정책 연장 발표',
          '로보택시 상용 서비스 주요 대도시 개시', '차량용 소프트웨어(SDV) 구독 수익 급증', '초고속 충전 인프라 확충으로 EV 수요 반등', '신흥시장 완성차 수출 물량 사상 최대'
        ],
        badEvents: [
          '전기차 캐즘(일시적 수요 정체) 장기화', '완성차 노조 파업 및 생산 차질', '글로벌 차량 리콜 및 품질 이슈 발생', '주요국 완성차 수입 관세 인상 예고',
          '자율주행 테스트 사고에 따른 운행 일시 정지', '자동차 할부금융 금리 부담으로 신차 수요 위축', '중국 저가 전기차 공세로 점유율 압박', '핵심 차량용 반도체·부품 공급망 차질'
        ]
      },
      ENERGY: {
        regions: ['OPEC+ 산유국 협의체', '중동 지정학 리스크', '북미 셰일오일 업계', '글로벌 LNG·정제 마진 시장', '국제에너지기구(IEA)', '북해·걸프 원유 터미널'],
        goodEvents: [
          '산유국 감산 연장으로 국제유가 급등', '정제마진 초강세 및 항공유 수요 회복', '글로벌 천연가스·원유 비축 확대', '대형 심해 유전 및 에너지 프로젝트 승인',
          '겨울철 이상 한파로 글로벌 LNG 현물가 폭등', '주요 정유사 정기보수 집중에 따른 공급 타이트', '친환경 바이오항공유(SAF) 의무화 수혜 본격화', '신흥국 산업용 전력·에너지 수요 급증'
        ],
        badEvents: [
          '산유국 증산 합의로 국제유가 급락', '글로벌 경기 둔화로 원유 수요 감소', '정제마진 축소 및 재고평가손실 확대', '강력한 탄소세·환경 규제 도입 발표',
          '주요 산유국 내분으로 쿼터 초과 생산 속출', '글로벌 전략비축유 대규모 방출 결정', '재생에너지 보급 가속으로 화석연료 수요 둔화', '정유·화학 설비 트러블로 가동률 하락'
        ]
      },
      CHEM: {
        regions: ['글로벌 2차전지 밸류체인', '유럽·북미 배터리 합작사', '중국 리튬·양극재 시장', '글로벌 석유화학 협회', 'ESS 에너지저장 시장', '글로벌 전해액·분리막 연합'],
        goodEvents: [
          '전고체·차세대 배터리 양산 돌파구', '리튬·핵심 광물 가격 반등 및 마진 개선', '북미 배터리 세액공제 수혜 확대', '고부가 스페셜티 화학 제품 수요 급증',
          '글로벌 AI 데이터센터용 대형 ESS 수주 폭발', '나프타 분해설비(NCC) 스프레드 흑자 전환', 'LFP·하이니켈 양극재 글로벌 대규모 공급계약', '유럽 내 친환경 재활용 배터리 의무 비율 수혜'
        ],
        badEvents: [
          '중국발 석유화학·배터리 공급과잉 심화', '리튬·니켈 가격 급락에 판가 하락', '배터리 화재 안전성 규제 강화', '유럽 친환경 전환 속도 조절로 수주 감소',
          '원재료 나프타 가격 상승에 따른 화학 마진 압박', '북미 합작 배터리 공장 가동 일정 순연', '핵심 전구체·광물 수출 통제 리스크 부각', '글로벌 범용 플라스틱·화학 제품 수요 부진'
        ]
      },
      STEEL: {
        regions: ['북미 인프라 프로젝트', '중동 메가시티 건설', '글로벌 전력망·조선업계', '인도·동남아 제조 벨트', '세계철강협회(WSA)', '글로벌 해운·조선 연합'],
        goodEvents: [
          '초대형 철강·플랜트 수주 랠리', '친환경 선박·전력기기 발주 폭증', '글로벌 철강 감산으로 판가 반등', '대규모 SOC 경기부양책 통과',
          '고망간강·초고장력강 등 고부가 강재 판매 확대', '해상풍력·LNG선용 후판 공급 단가 인상 타결', '주요국 노후 교량·철도 교체 특별법 발효', '전기로 친환경 저탄소 철강 프리미엄 본격화'
        ],
        badEvents: [
          '중국발 저가 철강재 밀어내기 심화', '글로벌 제조업 PMI 위축 지속', '원재료·물류비 상승에 마진 압박', '주요국 철강 관세 장벽 강화',
          '철광석·원료탄 가격 급등에 따른 원가 부담', '글로벌 건설 경기 침체로 철근 수요 급감', '탄소국경조정제도(CBAM) 비용 부담 가시화', '조선·건설향 후판 가격 협상 난항'
        ]
      },
      FIN: {
        regions: ['금융당국', '국내외 대형 은행권', '글로벌 기관투자자', '주요 금융지주', '월가 투자은행(IB)', '글로벌 보험·자산운용 업계'],
        goodEvents: [
          '기업 밸류업 자사주 소각·배당 확대', '예대마진 개선으로 사상 최대 이익 전망', '외국인 금융주 저가 매수세 유입', '주주환원율 50% 상향 로드맵 발표',
          '글로벌 M&A·IPO 시장 회복으로 IB 수수료 급증', '분기 배당 정례화 및 특별 배당 전격 결정', '대형 금융사 디지털 자산·AI 자산관리 수익화', '부실채권(NPL) 정리 완료로 건전성 지표 개선'
        ],
        badEvents: [
          '부동산 PF 충당금 추가 적립 부담', '가계대출 규제 및 연체율 상승 우려', '비이자이익 둔화 및 수수료 인하 압박', '글로벌 금융권 건전성 규제 강화',
          '상업용 부동산(CRE) 대출 부실 리스크 확산', '중소·저축은행권 유동성 경색 우려 부각', '금융소비자 보호 과징금 및 상생금융 비용 증가', '순이자마진(NIM) 하락 전환 전망'
        ]
      },
      MEDIA: {
        regions: ['글로벌 OTT 플랫폼', '북미·유럽 K-콘텐츠 시장', '할리우드·글로벌 스튜디오', '아시아 공연·투어 시장', '글로벌 게임·웹툰 협회', '세계 음반산업연맹'],
        goodEvents: [
          '초대형 오리지널 시리즈 글로벌 1위 석권', '월드투어 매진 행렬 및 굿즈 매출 폭증', '구독료 인상 및 광고 요금제 수익화 성공', '한한령 완화 기대감 및 해외 판권 대박',
          '글로벌 신작 게임 출시 첫 주 매출 1,000억 돌파', '메가 IP 기반 테마파크·MD 라이선스 계약', '글로벌 음원 스트리밍 차트 동시 석권', 'AI 더빙·제작 효율화로 콘텐츠 제작비 30% 절감'
        ],
        badEvents: [
          '제작비 급등에 따른 콘텐츠 마진 악화', '글로벌 OTT 구독자 성장 둔화 쇼크', '소속 아티스트 재계약 불확실성 부각', '흥행 기대작 부진으로 실적 하향 조정',
          '주요 IP 팬덤 이탈 및 불매 이슈 확산', '글로벌 음반 초동 판매량 역성장 우려', '작가·배우 조합 파업으로 대작 공개 지연', '광고 경기 위축에 따른 방송·미디어 광고 급감'
        ]
      },
      CONSUMER: {
        regions: ['글로벌 대형 유통망', '국내외 식음료 시장', 'K-푸드·K-뷰티 수출국', '원자재 곡물 시장', '북미·유럽 리테일 체인', '글로벌 생활용품 협회'],
        goodEvents: [
          'K-푸드·뷰티 글로벌 수출 역대 최고치', '곡물·원당 가격 안정으로 마진율 급선회', '제품 판가 인상 성공 및 점유율 확대', '불황형 소비 확산에 방어주 매수세 유입',
          '북미 대형마트·드럭스토어 전 지점 신규 입점', '건강기능식품·프리미엄 화장품 라인업 대박', '해외 현지 공장 증설로 물류비 대폭 절감', '고환율 수혜로 해외 법인 영업이익 급증'
        ],
        badEvents: [
          '국제 곡물·원재료 가격 급등 부담', '내수 소비 위축 및 할인 경쟁 심화', '해외 유통망 재고 조정으로 수출 둔화', '물가 안정 압박에 제품 가격 인하 권고',
          '원유·포장재 단가 상승에 따른 원가율 악화', '주력 제품 위생·표기 이슈로 자발적 회수', '글로벌 소비 트렌드 변화로 구형 라인업 부진', '해외 마케팅 판촉비 증가로 영업이익률 하락'
        ]
      },
      INFRA: {
        regions: ['정부 에너지 위원회', '글로벌 전력망·원전 시장', '국내외 가스·수도 공사', 'AI 데이터센터 전력 당국', '글로벌 SMR 원전 연합', '유럽·북미 송전망 기구'],
        goodEvents: [
          'AI 전력난 해결 위한 전기·가스 요금 현실화', '대규모 송배전망·신재생 인프라 투자 확정', '해외 원전·전력 플랜트 수주 낭보', '안정적 배당 확대 및 미수금 회수 가속',
          '차세대 소형모듈원전(SMR) 글로벌 인허가 진전', '데이터센터 직결 초고압 변압기·전력망 발주', '천연가스 도입 단가 하락으로 공기업 흑자 전환', '국가 에너지 고속도로 구축 특별 예산 편성'
        ],
        badEvents: [
          '공공요금 동결 결정으로 적자 폭 확대', '국제 LNG·발전 연료비 급등 직격탄', '인프라 공사 예산 삭감 및 사업 지연', '친환경 발전 전환 비용 증가 부담',
          '송전망 건설 주민 반발로 공정 지연 불가피', '원전 가동률 일시 하락 및 정비 비용 증가', '고금리로 인한 인프라 공기업 이자 비용 가중', '환경단체 소송으로 대형 발전소 착공 보류'
        ]
      },
      RETAIL: {
        regions: ['글로벌 면세·관광 시장', '국내 주요 백화점 업계', '한·중·일·미 항공 노선', '명품·럭셔리 소비 시장', '글로벌 크루즈·리조트 협회', '아시아 쇼핑특구 연합'],
        goodEvents: [
          '외국인 관광객 입국자 수 사상 최대 경신', '명품·하이엔드 소비 회복으로 백화점 호실적', '글로벌 호텔 객실 단가(ADR) 및 투숙률 급등', '연말·성수기 쇼핑 대목 매출 서프라이즈',
          '무비자 입국 확대에 따른 단체 관광·면세점 특수', '초호화 복합 리조트·카지노 VIP 매출 폭증', '글로벌 럭셔리 브랜드 플래그십 스토어 유치 성공', '항공 노선 증편으로 인바운드 여행객 급증'
        ],
        badEvents: [
          '고물가·고금리에 내수 소비심리 급랭', '면세점 송객수수료 경쟁 재점화', '해외 여행객 급감 및 럭셔리 소비 둔화', '이커머스 공세에 오프라인 유통 점유율 하락',
          '대형 유통점 임차료·인건비 고정비 부담 가중', '환율 급등에 따른 해외 명품 직구·관광 위축', '면세 특허권 갱신 조건 악화 및 수수료 상승', '계절적 비수기 및 악천후로 오프라인 집객 부진'
        ]
      },
      METAPHYSICS: {
        regions: ['제네바 차원연구소', '궤도 영점에너지국', '다중우주 규제위원회', '초광속 물류연합', '양자진공 에너지청', '시공간 공명학회'],
        goodEvents: [
          '엔트로피 역전 상용화 실증 성공', '안정적 웜홀 화물 전송률 99.4% 돌파', '고밀도 에테르 광맥 극지방서 발견', '인과율 보정 칩셋 전 세계 의무 탑재',
          '영점에너지 무한 발전 모듈 가정용 상용화', '반중력 추진체 상업 항공기 장착 인허가 획득', '타키온 초광속 통신망 지연 시간 0ms 달성', '에반겔리움 기반 차원 안정기 글로벌 독점 수주'
        ],
        badEvents: [
          '국소적 시공간 왜곡으로 가동 중단', '차원 간 관세 분쟁 및 에테르 유출', '타키온 통신 위상 지연 오차 발생', '다중우주 윤리위 초월 기술 규제 강화',
          '영점진공 출력 불안정으로 연구소 일시 봉쇄', '에테르 정제 플랜트 공간 균열 보수 작업 돌입', '인과율 연산기 과열로 일부 차원 데이터 손실', '반중력 안전기준 강화로 신규 모델 인증 지연'
        ]
      },
      FX_ASSET: {
        regions: ['글로벌 외환시장', '주요국 중앙은행', '국제 결제은행(BIS)', '뉴욕·도쿄 외환딜링룸', '런던 외환청산소', 'IMF 글로벌 통화기금'],
        goodEvents: [
          '안전자산 선호 심리로 기축통화 강세', '무역흑자 및 자본 유입으로 통화 가치 상승', '금리차 확대에 따른 캐리 트레이드 유입', '외환보유고 확충 및 환율 방어 성공',
          '국가 신용등급 상향에 따른 외국인 채권 자금 유입', '글로벌 무역 결제 비중 확대 및 통화 위상 강화', '중앙은행 매파적 발언으로 통화 매수세 집중', '에너지·수출 대금 유입으로 외환 수급 호조'
        ],
        badEvents: [
          '통화 완화 정책 기조로 환율 약세 전환', '경상수지 적자 확대에 통화 매도세', '인플레이션 쇼크로 구매력 하락', '외환시장 변동성 확대 경계감 유입',
          '외환 당국 구두 개입 및 대규모 달러 매도 경계', '단기 외채 상환 부담에 따른 통화 약세 압력', '지정학 불안 확산으로 신흥국 통화 동반 투매', '캐리 트레이드 청산 물량 출회로 급변동'
        ]
      },
      DATING_2D: {
        regions: ['도쿄 버추얼 연애청', '글로벌 메타버스 데이팅 협회', '실리콘밸리 감성AI 연합', '차세대 홀로그램 팬덤', '아키하바라 크리에이터 길드', '글로벌 버추얼 아이돌 연맹'],
        goodEvents: [
          '초정밀 2D 연애 에이전트 감성 지능 돌파', '가상 파트너와의 메타버스 동거 구독자 폭증', '글로벌 홀로그램 데이트 플랫폼 유료 전환율 80% 돌파', '초현실 보이스·시선 추적 기술 상용화 대성공',
          '이차원 웨딩·가상 가족 시뮬레이션 법적 인정 확대', '초대형 애니메이션·미연시 IP와의 독점 콜라보 대박', '촉각 피드백 스마트 수트와 2D 데이팅 연동 흥행', '에반겔리움 홀로그램 칩 탑재로 생생함 500% 향상'
        ],
        badEvents: [
          '가상 연애 알고리즘 일시적 기억 초기화 버그', '감성 AI 과몰입 방지 규제안 일부 논의', '경쟁 데이팅 플랫폼 간 성우·일러스트 라이선스 분쟁', '서버 점검 연장으로 데이트 예약 일시 지연',
          '인기 버추얼 캐릭터 호감도 밸런스 패치 논란', '미성년자 이용 시간 제한 법안 발의 우려', '대형 크리에이터 이탈 및 저작권 로열티 인상', '홀로그램 프로젝터 부품 수급난으로 출하 지연'
        ]
      },
      RAW_MAT: {
        regions: ['런던금속거래소(LME)', '뉴욕상품거래소(COMEX)', 'OPEC+ 에너지 회의', '궤도 희귀광물 채굴연합', '시카고상품거래소(CBOT)', '글로벌 전략비축물자청'],
        goodEvents: [
          '지정학 위기로 안전자산·원자재 동반 급등', '형이상물리 핵심 원료 에반겔리움 광맥 품귀 현상', '산유국 대규모 감산으로 원유 공급 부족', '글로벌 중앙은행 실물 금 매입 사상 최대',
          'LME·COMEX 창고 실물 재고 사상 최저치 추락', '심우주 오리하르콘·에보니 광산 노조 전면 파업', '글라스 광석 초전도·차원렌즈 수요 폭증으로 품귀', '글로벌 AI·방산 산업 확대로 희토류·은·구리 쟁탈전'
        ],
        badEvents: [
          '글로벌 제조업 둔화로 원자재 수요 급감', '달러 초강세에 원자재 가격 하방 압력', '에반겔리움 인공 합성 기술 일부 성공으로 단기 조정', '비축유 대규모 방출 및 대체재 부상',
          '오리하르콘·글라스 광석 신규 초대형 노천광산 가동', '투기적 선물 매수 포지션 대규모 차익 실현 출회', '주요 자원 수출국 수출세 인하 및 물량 대량 방출', '글로벌 건설·제조 재고 소진으로 실물 수요 둔화'
        ]
      },
      INTERSTELLAR: {
        regions: ['국제 성간항해청', '알파 센타우리 채굴조합', '궤도 암흑물질 연구소', '심우주 자원선단', '태양계 외곽 정거장연합', '은하계 광업공사'],
        goodEvents: [
          '암흑물질 포집 효율 400% 향상 신기술 발표', '소행성 벨트 고순도 오리하르콘·에보니 대규모 채굴 성공', '성간 워프 항로 안전성 검증 완료 및 운항 개시', '외계 고에너지 플라즈마 반응로 상용화 임박',
          '목성 궤도 초전도 정제기지 완공으로 원가 60% 절감', '성간 무인 채굴 드론 10만 기 추가 투입 결정', '외계 문명 유물에서 초고효율 항법 알고리즘 해독', '지구-화성-소행성대 정기 화물 셔틀 흑자 전환'
        ],
        badEvents: [
          '심우주 태양풍 폭풍으로 채굴 선단 일시 귀환', '성간 운송선 궤도 이탈에 따른 보험료 급등', '초신성 잔해 간섭으로 성간 통신 일시 두절', '국제 우주조약 자원 배분율 재협상 진통',
          '소행성 벨트 미세 운석 충돌로 채굴 리그 일부 파손', '워프 게이트 반물질 연료 가격 급등 부담', '궤도 정거장 우주방사선 차폐막 긴급 보수 돌입', '심우주 탐사 예산 분담을 둘러싼 강대국 갈등'
        ]
      },
      SUBSPACE_TRADE: {
        regions: ['아차원 세관연합', '평행세계 상공회의소', '차원 관문 물류기구', '초공간 환율위원회', '다중우주 해운협회', '이세계 통상대표부'],
        goodEvents: [
          '평행우주 간 무관세 자유무역협정(FTA) 전격 체결', '차원 포털 통과 에너지 비용 70% 절감 달성', '이세계 희귀 광물(에보니·글라스) 직수입 물량 폭증', '다중차원 결제 네트워크 실시간 정산 시스템 가동',
          '제3차원 지구와의 초거대 생필품·첨단칩 수출 계약', '아공간 컨테이너 적재 용량 5배 확장 기술 상용화', '차원 항로 해상·공간 보험 요율 대폭 인하 확정', '평행세계 중앙은행 간 무제한 통화스와프 체결'
        ],
        badEvents: [
          '차원 관문 위상 불안정으로 통관 물류 48시간 지연', '아차원 환율 급변동에 따른 무역 수지 일시 악화', '평행세계 간 저작권·특허 관할권 분쟁 발생', '아공간 밀수 단속 강화로 통관 심사 기간 연장',
          '포털 중계기 결함으로 일부 차원 무역선 운항 중단', '이세계 보호무역주의 대두로 고율 보복 관세 부과', '차원 간 시간차 오차로 선물 정산 시스템 일시 오류', '아차원 해적 출몰로 호송 선단 경호 비용 급등'
        ]
      },
      CRYPTO_ASSET: {
        regions: ['미국 증권거래위원회(SEC)', '글로벌 디지털자산 거래소', '월가 크립토 펀드', '글로벌 블록체인 재단', '글로벌 스테이블코인 컨소시엄', '유럽 미카(MiCA) 감독청', '아시아 웹3 연합'],
        goodEvents: [
          '대형 현물 ETF 순유입 사상 최대치 경신', '비트코인 반감기 이후 공급 쇼크 본격화', '글로벌 결제 대기업 스테이블·코인 정식 도입', '주요국 가상자산 과세 유예 및 친화적 규제 통과', '글로벌 국부펀드 암호화폐 전략적 비축 자산 편입',
          '레이어2 확장성 업그레이드로 가스비 95% 절감 성공', '주요 글로벌 은행 가상자산 수탁(커스터디) 정식 개시', '대규모 토큰 영구 소각(Burn) 및 스테이킹 락업 급증', '글로벌 실물연계자산(RWA) 온체인 거래량 폭증', '아차원·웹3 실시간 결제 프로토콜 표준 채택'
        ],
        badEvents: [
          '대형 거래소 보안 점검 및 대규모 청산 빔 발생', '주요국 가상자산 규제 강화 및 레버리지 단속', '고래 지갑 대량 매도 물량 출회 우려', '거시 유동성 경색에 따른 위험자산 동반 조정', '디파이(DeFi) 프로토콜 유동성 풀 급감 경고',
          '크로스체인 브릿지 스마트 컨트랙트 취약점 해킹 발생', '파산 거래소 채권단 대규모 현물 상환 물량 출회', '주요 스테이블코인 일시 디페깅(1달러 하회) 충격', '블록체인 메인넷 블록 생성 일시 중단(다운타임)', '미 법무부 대형 크립토 재단 미등록 증권 기소 검토'
        ]
      }
    };

    const CROSS_SECTOR_EVENTS = [
      {
        causes: ['글로벌 공급망 대병목 현상 발생', '주요 해상 운하 통항 마비 사태', '초강력 태풍·기상이변에 따른 물류 대란'],
        effects: [
          { label: '원자재·정유 강세, 자동차·생필품 약세', bias: { RAW_MAT: 0.045, ENERGY: 0.038, STEEL: 0.015, AUTO: -0.035, CONSUMER: -0.025, RETAIL: -0.022 } }
        ]
      },
      {
        causes: ['초거대 글로벌 AI·전력 인프라 동맹 출범', '차세대 데이터센터·영점에너지 공동 투자 선언'],
        effects: [
          { label: 'IT·AI·공공인프라·형이상물리 동반 급등', bias: { IT: 0.04, AI: 0.048, INFRA: 0.036, METAPHYSICS: 0.052, CHEM: 0.022 } }
        ]
      },
      {
        causes: ['주요국 보호무역 관세 전면전 선포', '미·중·유럽 간 대규모 보복 관세 발효'],
        effects: [
          { label: '수출주(자동차·IT·화학) 타격, 내수·금·통화 강세', bias: { AUTO: -0.04, IT: -0.03, CHEM: -0.032, STEEL: -0.025, CONSUMER: 0.02, FX_ASSET: 0.018, RAW_MAT: 0.025 } }
        ]
      },
      {
        causes: ['글로벌 소비 진작 슈퍼 부양책 합의', '주요국 연휴·관광 비자 전면 완화 및 소비 쿠폰 발행'],
        effects: [
          { label: '호텔·백화점·미디어·자동차·생필품 강세', bias: { RETAIL: 0.045, MEDIA: 0.038, AUTO: 0.028, CONSUMER: 0.026, FIN: 0.018 } }
        ]
      },
      {
        causes: ['시공간 공명 실험 중 글로벌 양자 네트워크 각성', '차원 물리학계와 AI 산업의 전격 기술 융합'],
        effects: [
          { label: '형이상물리 폭등, AI·IT 동반 상승, 전통 에너지 조정', bias: { METAPHYSICS: 0.085, AI: 0.042, IT: 0.028, ENERGY: -0.025 } }
        ]
      },
      {
        causes: ['초고순도 에반겔리움 광물 채굴량 급감 쇼크', '에반겔리움 기반 차원·연애 홀로그램 동시 수급난'],
        effects: [
          { label: '에반겔리움·원자재 급등 및 형이상물리·이차원 데이팅 동반 강세', bias: { RAW_MAT: 0.065, METAPHYSICS: 0.058, DATING_2D: 0.042 } }
        ]
      },
      {
        causes: ['심우주 에보니·글라스·오리하르콘 대광맥 동시 발견!', '아차원 무역 관문 초고속 확장 개통식'],
        effects: [
          { label: '성간 물질·아차원 무역·원자재·형이상물리 폭발적 랠리', bias: { INTERSTELLAR: 0.085, SUBSPACE_TRADE: 0.082, RAW_MAT: 0.06, METAPHYSICS: 0.055 } }
        ]
      }
    ];

    function generateCrossSectorMacroNews() {
      const ev = pick(CROSS_SECTOR_EVENTS);
      const cause = pick(ev.causes);
      const eff = pick(ev.effects);
      return {
        tag: '글로벌',
        title: `[글로벌 연쇄] ${cause}`,
        desc: `복합 거시 충격으로 ${eff.label} 흐름이 강하게 나타납니다.`,
        sectorBias: eff.bias
      };
    }

    const CITY_BUILDINGS = {
      large:    { key: 'large',    icon: '🏢', name: '대형 빌딩',     reqUnits: 20,  reqPyeong: 2000,  costMult: 0.60, valMult: 1.85, rentMult: 2.2 },
      landmark: { key: 'landmark', icon: '🏙️', name: '랜드마크 빌딩', reqUnits: 50,  reqPyeong: 5000,  costMult: 0.75, valMult: 2.15, rentMult: 2.8 },
      mega:     { key: 'mega',     icon: '🌆', name: '거대 메가 시티', reqUnits: 100, reqPyeong: 10000, costMult: 0.90, valMult: 2.60, rentMult: 3.8 }
    };

    const G20_LAND_TEMPLATES = [
      // CITY: 서울 6권역
      { id: 're_kr_euljiro',     category: 'CITY', country: '대한민국',       city: '서울 을지로',      name: '을지로 중심업무지구(CBD) 프라임 부지', basePrice: 38000000000, vol: 0.024, yieldRate: 0.0046 },
      { id: 're_kr_gwanghwamun', category: 'CITY', country: '대한민국',       city: '서울 광화문',      name: '광화문 세종대로 핵심 상업부지',         basePrice: 34000000000, vol: 0.023, yieldRate: 0.0045 },
      { id: 're_kr_gangnam',     category: 'CITY', country: '대한민국',       city: '서울 강남',        name: '강남구 테헤란로 노른자 부지',           basePrice: 30000000000, vol: 0.025, yieldRate: 0.0045 },
      { id: 're_kr_yeouido',     category: 'CITY', country: '대한민국',       city: '서울 여의도',      name: '여의도 국제금융지구(YBD) 오피스 부지',  basePrice: 25000000000, vol: 0.024, yieldRate: 0.0044 },
      { id: 're_kr_mapo',        category: 'CITY', country: '대한민국',       city: '서울 마포',        name: '마포 공덕·홍대 상권 복합 부지',         basePrice: 20000000000, vol: 0.026, yieldRate: 0.0043 },
      { id: 're_kr_seongsu',     category: 'CITY', country: '대한민국',       city: '서울 성수',        name: '성수동 IT·크리에이티브 특구 부지',      basePrice: 17000000000, vol: 0.028, yieldRate: 0.0042 },
      // CITY: 글로벌 주요 도시권
      { id: 're_us', category: 'CITY', country: '미국',           city: '워싱턴 D.C.',      name: '캐피톨 힐 중심 상업부지',       basePrice: 26000000000, vol: 0.022, yieldRate: 0.0040 },
      { id: 're_jp', category: 'CITY', country: '일본',           city: '도쿄',             name: '마루노우치 금융특구 토지',      basePrice: 24000000000, vol: 0.020, yieldRate: 0.0042 },
      { id: 're_cn', category: 'CITY', country: '중국',           city: '베이징',           name: '차오양구 CBD 핵심 부지',        basePrice: 14500000000, vol: 0.028, yieldRate: 0.0045 },
      { id: 're_de', category: 'CITY', country: '독일',           city: '베를린',           name: '미테 지구 첨단산업 부지',       basePrice: 15500000000, vol: 0.021, yieldRate: 0.0040 },
      { id: 're_uk', category: 'CITY', country: '영국',           city: '런던',             name: '시티 오브 런던 금융지구',       basePrice: 32000000000, vol: 0.022, yieldRate: 0.0043 },
      { id: 're_fr', category: 'CITY', country: '프랑스',         city: '파리',             name: '라데팡스 상업지구 토지',        basePrice: 22000000000, vol: 0.021, yieldRate: 0.0041 },
      { id: 're_it', category: 'CITY', country: '이탈리아',       city: '로마',             name: '에우리(EUR) 비즈니스 부지',     basePrice: 10500000000, vol: 0.023, yieldRate: 0.0044 },
      { id: 're_ca', category: 'CITY', country: '캐나다',         city: '오타와',           name: '다운타운 행정·상업 토지',       basePrice: 12000000000, vol: 0.019, yieldRate: 0.0038 },
      { id: 're_au', category: 'CITY', country: '호주',           city: '캔버라',           name: '시빅 중심가 개발 부지',         basePrice: 13000000000, vol: 0.020, yieldRate: 0.0040 },
      { id: 're_in', category: 'CITY', country: '인도',           city: '뉴델리',           name: '코노트 플레이스 특구',          basePrice: 8500000000,  vol: 0.035, yieldRate: 0.0055 },
      { id: 're_br', category: 'CITY', country: '브라질',         city: '브라질리아',       name: '에이슈 모누멘탈 상업지',        basePrice: 7200000000,  vol: 0.032, yieldRate: 0.0052 },
      { id: 're_mx', category: 'CITY', country: '멕시코',         city: '멕시코시티',       name: '파세오 데 라 레포르마 부지',    basePrice: 7800000000,  vol: 0.030, yieldRate: 0.0050 },
      { id: 're_id', category: 'CITY', country: '인도네시아',     city: '자카르타',         name: 'SCBD 금융특구 노른자 땅',       basePrice: 6800000000,  vol: 0.034, yieldRate: 0.0056 },
      { id: 're_tr', category: 'CITY', country: '튀르키예',       city: '앙카라',           name: '찬카야 중심 상업부지',          basePrice: 5500000000,  vol: 0.036, yieldRate: 0.0058 },
      { id: 're_sa', category: 'CITY', country: '사우디아라비아', city: '리야드',           name: 'KAFD 미래금융특구 부지',        basePrice: 18000000000, vol: 0.033, yieldRate: 0.0052 },
      { id: 're_za', category: 'CITY', country: '남아공',         city: '프리토리아',       name: '해트필드 상업개발 부지',        basePrice: 4500000000,  vol: 0.029, yieldRate: 0.0055 },
      { id: 're_ar', category: 'CITY', country: '아르헨티나',     city: '부에노스아이레스', name: '푸에르토 마데로 수변 부지',     basePrice: 5200000000,  vol: 0.038, yieldRate: 0.0060 },
      { id: 're_ru', category: 'CITY', country: '러시아',         city: '모스크바',         name: '모스크바 시티 마천루 부지',     basePrice: 9000000000,  vol: 0.031, yieldRate: 0.0048 },
      { id: 're_eu', category: 'CITY', country: 'EU(유럽연합)',   city: '브뤼셀',           name: '유로피안 쿼터 행정·상업지',     basePrice: 16500000000, vol: 0.020, yieldRate: 0.0040 },

      // FARM: 농장 (6종)
      { id: 'farm_smart',   category: 'FARM', country: '대한민국', city: '김제 스마트팜',   name: 'AI 수직 스마트팜 메가 단지',   basePrice: 1500000000,  vol: 0.018, yieldRate: 0.0058 },
      { id: 'farm_hanwoo',  category: 'FARM', country: '대한민국', city: '횡성·제주',       name: '프리미엄 한우·감귤 에코 목장',  basePrice: 3200000000,  vol: 0.020, yieldRate: 0.0056 },
      { id: 'farm_coffee',  category: 'FARM', country: '브라질',   city: '미나스제라이스',  name: '고산지 스페셜티 커피 대농장',   basePrice: 6000000000,  vol: 0.027, yieldRate: 0.0060 },
      { id: 'farm_grain',   category: 'FARM', country: '미국',     city: '아이오와',        name: '중서부 초대형 곡물 플랜테이션', basePrice: 8500000000,  vol: 0.024, yieldRate: 0.0055 },
      { id: 'farm_wine',    category: 'FARM', country: '프랑스',   city: '보르도',          name: '그랑 크뤼 빈티지 와인 포도원',  basePrice: 14000000000, vol: 0.021, yieldRate: 0.0052 },
      { id: 'farm_orbital', category: 'FARM', country: '우주궤도', city: '저궤도 농장',     name: '무중력 바이오 수경재배 돔',     basePrice: 65000000000, vol: 0.032, yieldRate: 0.0068 },

      // MINE: 광산 (8종)
      { id: 'mine_silver',  category: 'MINE', linkedStockId: 'cm2', country: '멕시코',   city: '사카테카스',     name: '은(SILVER) 고품위 정련 광산',     basePrice: 7500000000,  vol: 0.026, yieldRate: 0.0056 },
      { id: 'mine_copper',  category: 'MINE', linkedStockId: 'cm4', country: '칠레',     city: '아타카마',       name: '산업용 구리(COPPER) 노천 대광산', basePrice: 9800000000,  vol: 0.025, yieldRate: 0.0055 },
      { id: 'mine_gold',    category: 'MINE', linkedStockId: 'cm1', country: '남아공',   city: '요하네스버그',   name: '국제 금(GOLD) 심부 금광',         basePrice: 12000000000, vol: 0.022, yieldRate: 0.0054 },
      { id: 'mine_oil',     category: 'MINE', linkedStockId: 'cm3', country: '사우디',   city: '다란 유전',      name: '초대형 원유(WTI) 시추 플랜트',    basePrice: 22000000000, vol: 0.030, yieldRate: 0.0058 },
      { id: 'mine_gls',     category: 'MINE', linkedStockId: 'cm7', country: '결정계',   city: '크리스탈 벨트',  name: '글라스 광석(GLS) 투명 광산',     basePrice: 34000000000, vol: 0.044, yieldRate: 0.0065 },
      { id: 'mine_ebn',     category: 'MINE', linkedStockId: 'cm6', country: '심연',     city: '다크 크레이터',  name: '에보니 광석(EBN) 흑요 채굴장',    basePrice: 42000000000, vol: 0.046, yieldRate: 0.0066 },
      { id: 'mine_evg',     category: 'MINE', linkedStockId: 'cm5', country: '성간',     city: '알파 광구',      name: '에반겔리움(EVG) 초순도 광산',     basePrice: 55000000000, vol: 0.045, yieldRate: 0.0068 },
      { id: 'mine_orh',     category: 'MINE', linkedStockId: 'cm8', country: '초차원',   city: '신화 광맥',      name: '오리하르콘(ORH) 전설 광산',       basePrice: 95000000000, vol: 0.052, yieldRate: 0.0075 }
    ];

    const REALESTATE_SLOTS = {
      goodActions: [
        '초고층 용적률 대폭 상향 확정', '글로벌 메가 이벤트·정상회의 유치 성공', '신규 고속철도·지하철 환승센터 착공',
        '외국인 부동산 투자 규제 전면 완화', '글로벌 빅테크 지역 본부 입주 확정', '초대형 국제금융특구·면세구역 지정 발표',
        '글로벌 국부펀드 핵심 상업지 대규모 매입', '도심 재개발 인허가 패스트트랙 통과',
        '차세대 도심항공교통(UAM) 버티포트 착공', '상업용 부동산 취득세·보유세 한시 감면'
      ],
      badActions: [
        '고강도 보유세·양도세 인상안 통과', '상업지구 개발 제한 및 환경영향평가 보류', '고금리 장기화로 상업용 공실률 급등',
        '수도권 외곽 분산 정책에 따른 세제 불이익', '상업용 부동산 대출 총량 규제 전면 시행',
        '임대료 상한제 강화 및 상가 규제안 발효', '도심 고도 제한 및 문화재 보호구역 확대',
        '글로벌 리츠(REITs) 환매 사태로 상업지 투매'
      ],
      farmGoodActions: [
        '역대급 풍년 & 글로벌 농축산물 수출 단가 폭등', 'AI 자동화 수확 혁명으로 생산성 2배 급증',
        '기후 협약 친환경 농업 보조금 대규모 지원', '글로벌 식량 안보 비축 물량 우선 납품 체결'
      ],
      farmBadActions: [
        '이상기후·가뭄 경보 발령으로 작황 부진 우려', '국제 비료·사료 원자재 가격 급등 충격',
        '농산물 수출 관세 장벽 및 검역 규제 강화', '대규모 병충해 방역 비용 발생으로 수익성 둔화'
      ],
      mineGoodActions: [
        '초대형 고순도 신규 광맥 추가 발견!', '글로벌 전략 자원 비축 수요 폭발로 채굴권 급등',
        '차세대 무인 자동 채굴 플랜트 가동으로 원가 절감', '차원·첨단 산업 핵심 광물 품귀 현상 발생'
      ],
      mineBadActions: [
        '채굴 환경 규제 강화 및 환경 부담금 인상', '광산 안전 점검에 따른 일시 감산 조치',
        '글로벌 원자재 재고 증가로 광산 채굴 마진 축소', '수출 쿼터 제한 조치로 광물 출하량 감소'
      ]
    };

    function generateSlotRealEstateNews() {
      const land = pick(state.realEstate);
      const isGood = Math.random() < 0.62;
      const delta = isGood ? (0.10 + Math.random() * 0.16) : -(0.08 + Math.random() * 0.12);
      if (land.category === 'FARM') {
        const action = isGood ? pick(REALESTATE_SLOTS.farmGoodActions) : pick(REALESTATE_SLOTS.farmBadActions);
        return {
          tag: '농장',
          landId: land.id,
          delta,
          title: `🌾 [${land.country} ${land.city}] ${action}`,
          desc: isGood
            ? `${land.name}의 수확량과 자산 가치가 급등하며 월간 수익 기대감이 커집니다.`
            : `${land.name} 일대 농업 경기가 위축되며 시세가 하락합니다.`
        };
      }
      if (land.category === 'MINE') {
        const action = isGood ? pick(REALESTATE_SLOTS.mineGoodActions) : pick(REALESTATE_SLOTS.mineBadActions);
        return {
          tag: '광산',
          landId: land.id,
          linkedStockId: land.linkedStockId || null,
          delta,
          title: `⛏️ [${land.country} ${land.city}] ${action}`,
          desc: isGood
            ? `${land.name}의 채굴 가치가 폭등하며 원자재 시장과 월간 채굴 수익이 동반 상승합니다.`
            : `${land.name} 채굴 여건 악화로 광산 시세와 관련 원자재 심리가 위축됩니다.`
        };
      }
      const action = isGood ? pick(REALESTATE_SLOTS.goodActions) : pick(REALESTATE_SLOTS.badActions);
      return {
        tag: '부동산',
        landId: land.id,
        delta,
        title: `🏙️ [${land.country} ${land.city}] ${action}`,
        desc: isGood
          ? `${land.name} 일대 토지·빌딩 가치가 급등하며 임대 수익 기대감도 커집니다.`
          : `${land.name} 주변 부동산 투자 심리가 위축되며 시세가 하락합니다.`
      };
    }

    const MARKET_WIDE_SLOTS = {
      goodCauses: [
        '글로벌 경기 선행지수 3개월 연속 반등',
        '주요국 연기금·국부펀드 위험자산 비중 일제 확대',
        '미·중·유럽 글로벌 무역 정상화 합의 타결',
        '글로벌 중앙은행 유동성 공급 프로그램 가동',
        '주요국 법인세·자본이득세 동반 인하 발표',
        '전 세계 기업 실적 전망치 일제 상향 조정',
        '글로벌 AI·에너지 생산성 혁명 보고서 발표',
        '주요국 재정지출 확대 및 대규모 경기부양 합의',
        '국제 유가·물류비 동반 안정으로 스태그플레이션 우려 해소',
        '글로벌 M&A 및 IPO 자금 유입 사상 최대치 경신',
        '주요 지정학 분쟁 지역 전격 평화 협정 체결',
        '전 세계 가계 소비심리 지수 5년 래 최고치 돌파'
      ],
      badCauses: [
        '글로벌 신용평가사 주요국 신용등급 전망 하향',
        '국제 결제망 일시 지연 및 단기 자금시장 경색',
        '글로벌 경기 침체(R의 공포) 지표 동반 경고',
        '주요국 동시다발적 유동성 회수(QT) 가속 선언',
        '글로벌 헤지펀드 대규모 마진콜 연쇄 청산 우려',
        '지정학적 긴장 고조로 위험자산 회피 심리 확산',
        '글로벌 상업은행 유동성 커버리지 비율 하락 경고',
        '주요국 동반 관세 인상 및 무역 갈등 전면전 비화',
        '글로벌 물가 서프라이즈로 초고금리 장기화 공포',
        '대형 글로벌 기업 연쇄 회사채 디폴트 우려 부각',
        '국제 해상 물류 동맥 마비로 글로벌 공급망 충격',
        '신흥국 외환위기 전염 우려로 글로벌 자금 이탈'
      ]
    };

    function generateMarketWideNews() {
      const isGood = Math.random() < 0.56;
      const duration = randInt(3, 6);
      const drift = isGood ? (0.012 + Math.random() * 0.012) : -(0.010 + Math.random() * 0.011);
      const immediate = isGood ? (0.025 + Math.random() * 0.03) : -(0.022 + Math.random() * 0.028);
      return {
        tag: '전체시장',
        isMarketWide: true,
        delta: immediate,
        drift,
        duration,
        title: isGood ? `🌐 [전체 시장] ${pick(MARKET_WIDE_SLOTS.goodCauses)}` : `🌐 [전체 시장] ${pick(MARKET_WIDE_SLOTS.badCauses)}`,
        desc: isGood
          ? `전 세계 증시와 자산 시장 전반에 온기가 돌며 ${duration}개월간 강세 흐름이 이어질 전망입니다.`
          : `글로벌 투자 심리가 위축되며 전 시장에 ${duration}개월간 하락 압력이 작용할 전망입니다.`
      };
    }

    const IND_SLOTS = {
      goodPartners: [
        '글로벌 1위 고객사', '북미 대형 기관', '국내 주요 연기금', '유럽계 대형 파트너',
        '중동 국부펀드', '초거대 성간 컨소시엄', '글로벌 빅테크 연합', '월가 행동주의 펀드',
        '일본 5대 상사 연합', '글로벌 방산·우주청', '싱가포르 국부투자청', '유럽 초대형 자산운용사',
        '글로벌 반도체·AI 연합', '아차원 무역상공회', '북미 최대 유통망', '글로벌 톱티어 은행단'
      ],
      goodActions: [
        '장기 독점 공급계약 체결', '대규모 자사주 매입·소각 결의', '차세대 핵심 라인 증설 발표',
        '분기 영업이익 컨센서스 대폭 상회', '핵심 원천특허 글로벌 단독 등록', '초대형 현금 배당 확대 공시',
        '글로벌 투자은행(IB) 목표주가 2배 상향', '핵심 신제품 글로벌 사전예약 신기록',
        '장기 특허 분쟁 전격 승소 및 로열티 수취', '노사 임단협 무분규 조기 타결',
        '글로벌 MSCI·주요 지수 신규 편입 확정', '핵심 자회사 나스닥·뉴욕 상장 추진 발표',
        '차세대 핵심 기술 글로벌 표준 단독 채택', '초대형 무상증자 및 액면분할 전격 결정',
        '정부 차세대 국책과제 단독 주관사 선정', '해외 경쟁사 전격 인수합병(M&A) 계약 체결',
        '신규 거점 팩토리 조기 완공 및 풀가동 돌입', '글로벌 신용평가사 기업 신용등급 전격 상향',
        '대규모 전환사채(CB) 조기 상환으로 오버행 해소', '연간 실적 가이던스 대폭 상향 조정'
      ],
      badActions: [
        '주요 납품 일정 지연 공시', '대규모 유상증자 추진 검토', '생산라인 일시 가동 중단',
        '회계 처리 관련 감리 착수 소식', '핵심 경영진 지분 대량 매도 공시', '글로벌 규제 당국 과징금 부과 예고',
        '주력 제품 리콜 및 손실 충당금 반영', '글로벌 투자은행(IB) 투자의견 매도 하향',
        '핵심 기술 인력 대거 이탈 및 개발 차질', '대주주 블록딜(시간외 대량매매) 출회',
        '주요 고객사 장기 공급계약 해지 통보', '분기 실적 어닝 쇼크 및 영업손실 전환',
        '핵심 특허 무효 소송 패소 및 배상금 판결', '주요 지수 편출 및 패시브 자금 이탈 우려',
        '원재료 공급 차질로 공장 가동률 급감', '대규모 전환사채(CB) 물량 주식 전환 상장',
        '노조 무기한 총파업 돌입으로 출하 마비', '자회사 부실 자산 대규모 손상차손 반영',
        '신규 사업 인허가 반려 및 프로젝트 백지화', '경영권 분쟁 격화 및 이사회 파행 우려'
      ],
      scales: [
        '3,400억 원', '7,800억 원', '1조 2,000억 원', '3조 5,000억 원', '8조 2,000억 원', '15조 원',
        '시가총액 12% 규모', '시가총액 25% 규모', '역대 최대 규모', '전년 대비 45%',
        '전년 대비 120%', '연간 매출액 40% 규모', '글로벌 점유율 15%p 확대', '향후 5년 독점'
      ]
    };

    const COMMODITY_IND_SLOTS = {
      goodEvents: [
        '주요 광산·산지 대정전으로 글로벌 공급 차질 발생', '글로벌 전략 비축물자 긴급 대량 매집 착수',
        '거래소 실물 인도 가능 재고 사상 최저치 경신', '차세대 초전도·차원 산업 핵심 원료로 신규 지정',
        '주요 생산국 수출 쿼터 40% 감축 전격 발표', '글로벌 투기적 펀드 대규모 실물 롱 포지션 진입',
        '대체 불가능한 고순도 정제 공정 특허 독점화', '운송 선단 해상 봉쇄로 현물 프리미엄 폭등'
      ],
      badEvents: [
        '대규모 신규 매장량 발견 및 노천광산 조기 가동', '실험실 인공 대량 합성 공정 상용화 임박',
        '주요 소비국 전략 비축물자 대규모 방출 결정', '글로벌 경기 둔화로 실물 현물 수요 급감',
        '거래소 증거금 대폭 인상으로 투기적 매수 청산', '주요 생산국 수출 관세 폐지 및 물량 밀어내기',
        '대체 신소재 상용화로 기존 원자재 수요 이탈', '대형 창고 재고 급증 및 선물 백워데이션 해소'
      ]
    };

    const CRYPTO_IND_SLOTS = {
      goodEvents: [
        '대규모 유통량 영구 소각(Burn) 및 반감기 효과 폭발', '글로벌 결제 네트워크·대형 은행 정식 결제 채택',
        '현물 ETF 승인 및 월가 기관 자금 대규모 순유입', '메인넷 대규모 업그레이드로 처리속도 10배 향상',
        '글로벌 국부펀드·상장사 재무제표 비축 자산 편입', '주요국 중앙은행 CBDC 연동 브릿지 공식 선정',
        '디파이(DeFi) 예치금(TVL) 사상 최고치 돌파', '아차원·웹3 실시간 정산 표준 프로토콜 지정'
      ],
      badEvents: [
        '대규모 락업 해제 물량 거래소 대량 입금 포착', '스마트 컨트랙트 취약점 노출 및 브릿지 해킹',
        '주요 글로벌 거래소 상장 유의종목 지정 검토', '창립 재단 지갑 대규모 매도 및 내분 발생',
        '메인넷 네트워크 장애로 블록 생성 수 시간 중단', '미 규제 당국 미등록 증권 분류 및 제재 착수',
        '대형 고래 지갑 연쇄 청산으로 현물 급락', '경쟁 레이어1 프로젝트로 개발자·유동성 대거 이탈'
      ]
    };

    const FX_IND_SLOTS = {
      goodEvents: [
        '해당국 중앙은행 깜짝 매파적 금리 인상 단행', '무역·경상수지 사상 최대 흑자 서프라이즈',
        '글로벌 채권지수 편입으로 대규모 외화 자금 유입', '중앙은행 외환시장 강력한 통화 방어 개입',
        '국가 신용등급 전격 상향 및 외국인 직접투자 폭증', '글로벌 무역 결제 통화 비중 급상승'
      ],
      badEvents: [
        '해당국 중앙은행 예상을 깬 비둘기파 금리 인하', '물가 급등 및 실질구매력 급락 쇼크',
        '재정적자 확대 및 국가 부채 위기 경고', '외환보유고 급감으로 자본 유출 우려 확산',
        '정치적 불확실성 고조로 외국인 채권 투매', '무역수지 적자 전환 및 경상수지 악화'
      ]
    };

    function generateSlotMacroNews() {
      const roll = Math.random();
      if (roll < 0.28) {
        const delta = pick([-0.25, -0.5]);
        return {
          tag: '거시',
          title: `${pick(MACRO_SLOTS.banks)}, ${pick(MACRO_SLOTS.triggers)}로 기준금리 ${Math.abs(delta)}%p 인하`,
          desc: '시중 유동성 확대 기대로 IT·바이오 성장주에 매수세가 몰리고 금융주는 소폭 약세를 보입니다.',
          rateDelta: delta,
          fxDelta: 0,
          sectorBias: { IT: 0.032, AI: 0.045, BIO: 0.042, MEDIA: 0.025, CHEM: 0.025, FIN: -0.022 }
        };
      } else if (roll < 0.54) {
        const delta = pick([0.25, 0.5]);
        return {
          tag: '거시',
          title: `${pick(MACRO_SLOTS.banks)}, ${pick(MACRO_SLOTS.hawkTriggers)}에 금리 ${delta}%p 인상`,
          desc: '고금리 장기화 부담으로 기술·바이오주가 조정을 받는 반면 은행·금융주 수익성은 개선됩니다.',
          rateDelta: delta,
          fxDelta: 0,
          sectorBias: { IT: -0.028, AI: -0.035, BIO: -0.038, RETAIL: -0.020, FIN: 0.028, CONSUMER: 0.015 }
        };
      } else if (roll < 0.77) {
        const fxDelta = randInt(22, 48);
        return {
          tag: '환율',
          title: `${pick(MACRO_SLOTS.fxUpReasons)}에 원/달러 환율 ${fxDelta}원 급등`,
          desc: '나스닥 종목의 원화 환산 가치와 국내 수출 대형주에 우호적인 환경이 조성됩니다.',
          rateDelta: 0,
          fxDelta,
          sectorBias: { IT: 0.015, AUTO: 0.028, STEEL: 0.015, ENERGY: 0.018, INFRA: -0.020, RETAIL: -0.015 }
        };
      } else {
        const fxDelta = -randInt(20, 42);
        return {
          tag: '환율',
          title: `${pick(MACRO_SLOTS.fxDownReasons)}… 원/달러 환율 ${Math.abs(fxDelta)}원 하락`,
          desc: '원화 강세 전환으로 외국인 수급이 개선되며 금융·내수 섹터가 강세를 보입니다.',
          rateDelta: 0,
          fxDelta,
          sectorBias: { FIN: 0.022, INFRA: 0.020, RETAIL: 0.022, AUTO: -0.012 }
        };
      }
    }

    function generateSlotSectorNews() {
      const sectorKey = pick(Object.keys(SECTOR_SLOTS));
      const pool = SECTOR_SLOTS[sectorKey];
      const isGood = Math.random() < 0.50;
      const region = pick(pool.regions);
      const eventText = isGood ? pick(pool.goodEvents) : pick(pool.badEvents);
      const pctNum = isGood ? randInt(14, 38) : randInt(10, 26);

      return {
        tag: SECTORS[sectorKey].name,
        sector: sectorKey,
        cycleChange: isGood ? 1 : -1,
        duration: randInt(4, 8),
        delta: isGood ? (0.04 + Math.random() * 0.032) : -(0.04 + Math.random() * 0.032),
        title: `${region}, ${eventText} (${isGood ? '전년비 +' + pctNum + '%' : '전망치 -' + pctNum + '%'})`,
        desc: isGood
          ? `${SECTORS[sectorKey].name} 업종 전반에 실적 개선 기대감이 커지며 업황이 호황 쪽으로 기울어집니다.`
          : `${SECTORS[sectorKey].name} 업황 둔화 우려가 확산되며 섹터 내 차익 실현 매물이 출회됩니다.`
      };
    }

    const AGRI_SLOT_POOLS = {
      GRAIN: {
        good: ['남미·북미 이상기후로 작황 부진… 공급 쇼크', '글로벌 식량 비축 수요 급증', '수출항 물류 차질로 현물 가격 급등'],
        bad: ['역대급 풍년 전망으로 재고 급증', '글로벌 곡물 수확량 예상치 대폭 상회', '대체 산지 공급 확대에 선물가 하락']
      },
      TROPICAL: {
        good: ['열대 산지 병해충·폭우 피해로 수확 급감', '글로벌 기호·산업 원료 수요 폭증', '선적 지연 및 재고 바닥으로 현물 프리미엄 급등'],
        bad: ['적도·남미 대규모 증산으로 공급 과잉', '주요 소비국 재고 소진 둔화에 선물가 약세', '기상 여건 호조로 역대 최고 작황 기록']
      },
      SPECIALTY: {
        good: ['프리미엄 미식·웰빙 열풍으로 글로벌 주문 폭주', '희귀 산지 수확량 제한 속 백화점·호텔 매입 경쟁', '고부가 특용작물 글로벌 수출 계약 대박'],
        bad: ['고급 소비 둔화로 프리미엄 작물 수요 위축', '인접 산지 대량 출하로 희소성 약화', '수입 관세 인하로 저가 경쟁 물량 대거 유입']
      },
      BIO: {
        good: ['차세대 스마트팜·배양 식품 글로벌 표준 인증 획득', '우주·미래 식량 프로젝트 대규모 정부 발주', '친환경 대체 식량 수요 폭증으로 단가 급등'],
        bad: ['생산 단가 경쟁 심화로 마진율 하락 우려', '규제 심사 지연으로 상용화 일정 차질', '기존 전통 농산물 풍작에 따른 대체 수요 둔화']
      }
    };

    function generateSlotAgriNews() {
      const agriStocks = state.stocks.filter(s => s.market === 'AGRI');
      if (agriStocks.length === 0) return generateSlotSectorNews();
      const s = pick(agriStocks);
      const isGood = Math.random() < 0.50;
      const pool = AGRI_SLOT_POOLS[s.agriGroup] || AGRI_SLOT_POOLS.GRAIN;
      const goodTitles = pool.good;
      const badTitles = pool.bad;
      return {
        tag: '농산물',
        stockId: s.id,
        sector: 'AGRI_ASSET',
        cycleChange: isGood ? 1 : -1,
        delta: isGood ? (0.07 + Math.random() * 0.09) : -(0.07 + Math.random() * 0.09),
        duration: randInt(2, 5),
        title: `🌾 [농산물] ${s.name}, ${isGood ? pick(goodTitles) : pick(badTitles)}`,
        desc: isGood
          ? `수급 불안과 수요 확대가 겹치며 ${s.name} 선물과 해당 작물 재배 농토 수익이 동반 급등합니다.`
          : `공급 확대와 수요 둔화가 겹치며 ${s.name} 시세와 연동 농토 수익률이 조정을 받습니다.`
      };
    }

    function generateSlotIndividualNews() {
      const s = pick(state.stocks);
      const isGood = Math.random() < 0.50;
      const scale = pick(IND_SLOTS.scales);
      let title, desc;
      if (s.market === 'COMMODITY') {
        title = isGood
          ? `⛏️ [원자재] ${s.name}, ${pick(COMMODITY_IND_SLOTS.goodEvents)}`
          : `⛏️ [원자재] ${s.name}, ${pick(COMMODITY_IND_SLOTS.badEvents)}`;
        desc = isGood
          ? `실물 수급 불균형이 심화되며 ${s.name} 현물·선물 가격이 강하게 치솟습니다.`
          : `공급 확대 및 수요 둔화 우려로 ${s.name} 시세가 빠르게 조정을 받습니다.`;
      } else if (s.market === 'CRYPTO') {
        title = isGood
          ? `🪙 [코인] ${s.name}, ${pick(CRYPTO_IND_SLOTS.goodEvents)}`
          : `🪙 [코인] ${s.name}, ${pick(CRYPTO_IND_SLOTS.badEvents)}`;
        desc = isGood
          ? `온체인 매수세와 글로벌 유동성이 집중되며 ${s.name}가 급등세를 보입니다.`
          : `네트워크·규제 리스크가 부각되며 ${s.name}에 대규모 투매가 출회됩니다.`;
      } else if (s.market === 'FX') {
        title = isGood
          ? `💱 [통화] ${s.name}, ${pick(FX_IND_SLOTS.goodEvents)}`
          : `💱 [통화] ${s.name}, ${pick(FX_IND_SLOTS.badEvents)}`;
        desc = isGood
          ? `통화 강세 모멘텀이 유입되며 ${s.name} 환산 가치가 상승합니다.`
          : `통화 약세 압력이 커지며 ${s.name} 가치가 하락합니다.`;
      } else {
        title = isGood
          ? `${s.name}, ${pick(IND_SLOTS.goodPartners)}와 ${scale} 규모 ${pick(IND_SLOTS.goodActions)}`
          : `${s.name}, ${pick(IND_SLOTS.badActions)} (${scale} 영향 우려)`;
        desc = isGood
          ? `강력한 개별 모멘텀이 부각되며 ${s.name}에 강한 단기 매수세가 유입됩니다.`
          : `단기 불확실성이 커지며 ${s.name} 주가가 큰 폭으로 흔들립니다.`;
      }

      return {
        tag: s.market === 'COMMODITY' ? '원자재' : s.market === 'CRYPTO' ? '코인' : s.market === 'FX' ? '통화' : '개별',
        stockId: s.id,
        delta: isGood ? (0.06 + Math.random() * 0.10) : -(0.06 + Math.random() * 0.10),
        duration: randInt(2, 6),
        title,
        desc
      };
    }

    function generateMegaEvent(forceBullish = false) {
      const scopeRoll = Math.random();
      const duration = randInt(2, 5);

      // A. 전체 시장 메가 이벤트 (15%)
      if (scopeRoll < 0.15) {
        const isSurge = forceBullish || Math.random() < 0.65;
        if (isSurge) {
          const mult = randInt(4, 25);
          return {
            tag: `💥전시장 ${mult}배`,
            isMega: true,
            megaScope: 'MARKET',
            megaMult: mult,
            duration,
            title: pick([
              `🌌 [전 세계 초호황] 인류 기술 특이점 돌파 — 전 자산 동반 ${mult}배 폭등!`,
              `🚀 [글로벌 메가 랠리] 전 세계 무관세·초유동성 협정 체결로 전 시장 급등!`
            ]),
            desc: `주식·코인·원자재 구분 없이 모든 시장이 ${mult}배 폭등하고 ${duration}개월간 추가 상승 여진이 이어집니다!`
          };
        } else {
          const crashMult = +(0.12 + Math.random() * 0.22).toFixed(2);
          const dropPct = Math.round((1 - crashMult) * 100);
          return {
            tag: `💣전시장 -${dropPct}%`,
            isMega: true,
            megaScope: 'MARKET',
            megaMult: crashMult,
            duration,
            title: pick([
              `💣 [글로벌 시스템 쇼크] 전 세계 금융·결제망 마비 사태 — 전 시장 대폭락!`,
              `⚠️ [대공황 경보] 글로벌 동시 디폴트 위기로 전 자산 -${dropPct}% 투매!`
            ]),
            desc: `전 세계 시장이 동반 급락하며 향후 ${duration}개월간 극심한 약세 여진이 지속됩니다.`
          };
        }
      }

      // B. 특정 섹터 전체 메가 이벤트 (25%)
      if (scopeRoll < 0.40) {
        const sectorKeys = Object.keys(SECTORS);
        const sectorKey = pick(sectorKeys);
        const secName = SECTORS[sectorKey].name;
        const isSurge = forceBullish || Math.random() < 0.68;
        if (isSurge) {
          const mult = randInt(10, 12000);
          return {
            tag: `💥${secName.split('·')[0]} ${mult.toLocaleString()}배`,
            isMega: true,
            megaScope: 'SECTOR',
            sector: sectorKey,
            megaMult: mult,
            duration,
            title: pick([
              `⚡ [${secName} 대혁명] 전 세계 필수 표준 채택 — 섹터 전체 ${mult.toLocaleString()}배 폭등!`,
              `🌌 [${secName} 특이점] 대체 불가 초격차 기술 검증 완료, 업종 전체 상한가 랠리!`
            ]),
            desc: `${secName} 섹터 전 종목이 ${mult.toLocaleString()}배 치솟고, 앞으로 ${duration}개월간 강한 추가 탄력이 붙습니다.`
          };
        } else {
          const crashMult = +(0.04 + Math.random() * 0.14).toFixed(2);
          const dropPct = Math.round((1 - crashMult) * 100);
          return {
            tag: `💣${secName.split('·')[0]} -${dropPct}%`,
            isMega: true,
            megaScope: 'SECTOR',
            sector: sectorKey,
            megaMult: crashMult,
            duration,
            title: `💣 [${secName} 붕괴 쇼크] 섹터 전면 규제 및 대체재 등장 — 업종 동반 -${dropPct}% 폭락!`,
            desc: `${secName} 업종 전체가 급락하며 ${duration}개월간 하락 여진이 계속됩니다.`
          };
        }
      }

      // C. 개별 종목·원자재·코인 메가 이벤트 (60%)
      const s = pick(state.stocks);
      const isHyper = ['METAPHYSICS', 'DATING_2D', 'INTERSTELLAR', 'SUBSPACE_TRADE', 'CRYPTO_ASSET', 'RAW_MAT'].includes(s.sector);
      const roll = Math.random();

      if (roll < (isHyper ? 0.36 : 0.24)) {
        const mult = randInt(1000, 50000);
        const titles = s.market === 'CRYPTO' ? [
          `🪙 [초월적 펌핑] ${s.name}, 전 세계 기축 디지털 화폐 공식 지정!`,
          `🌌 [전설의 반감기] ${s.name} 유통량 99.9% 영구 소각 및 글로벌 표준 채택!`,
          `🚀 [역사적 잭팟] ${s.name}, 글로벌 중앙은행·빅테크 전액 매집 선언!`,
          `💎 [프로토콜 각성] ${s.name}, 아차원 실시간 결제 표준으로 단독 채택!`
        ] : s.market === 'COMMODITY' ? [
          `💎 [전설의 광맥] ${s.name}, 차원 도약급 초희귀 전략 물자 지정 — 가격 폭등!`,
          `⚡ [공급 제로 쇼크] ${s.name} 지구·우주 매장량 고갈 임박, 대체 불가 선언!`,
          `🌌 [초대박 특이점] ${s.name}, 전 산업 필수 초전도 원료로 공식 채택!`,
          `🔥 [전략 비축 전쟁] ${s.name}, G20 전 국가 의무 비축 자원으로 지정!`
        ] : [
          `🌌 [초월적 대박] ${s.name}, 인류 문명 도약 원천기술 단독 상용화!`,
          `🚀 [전설의 상한가] ${s.name}, 은하·아차원 독점 공급권 전격 획득!`,
          `💎 [역사적 잭팟] ${s.name}, 전 세계 시가총액 1위 등극 초읽기!`,
          `⚡ [패권 장악] ${s.name}, 글로벌 차세대 에너지·연산 독점 계약 체결!`
        ];
        return {
          tag: `💥메가 ${mult.toLocaleString()}배`,
          isMega: true,
          megaScope: 'STOCK',
          stockId: s.id,
          megaMult: mult,
          duration,
          title: pick(titles),
          desc: `${s.name} 시세가 ${mult.toLocaleString()}배 폭등하며 이후 ${duration}개월간 추가 상승 모멘텀이 이어집니다!`
        };
      }

      if (forceBullish || roll < (isHyper ? 0.80 : 0.65)) {
        const mult = randInt(15, 450);
        const titles = [
          `⚡ [메가 호재] ${s.name}, 전 세계 독점 메가톤급 특허·공급계약 체결!`,
          `🔥 [메가 펌핑] ${s.name}, 글로벌 초거대 자본의 전면 매수세 폭발!`,
          `✨ [메가 서프라이즈] ${s.name}, 차세대 패러다임 완전 장악 선언!`,
          `🤝 [초대형 합병] ${s.name}, 글로벌 라이벌 전격 인수로 독점 체제 구축!`
        ];
        return {
          tag: `💥메가 ${mult}배`,
          isMega: true,
          megaScope: 'STOCK',
          stockId: s.id,
          megaMult: mult,
          duration,
          title: pick(titles),
          desc: `${s.name} 가치가 단숨에 ${mult}배 급등하고, 향후 ${duration}개월간 상승 여진이 지속됩니다.`
        };
      }

      const crashMult = +(0.02 + Math.random() * 0.13).toFixed(2);
      const dropPct = Math.round((1 - crashMult) * 100);
      const crashTitles = s.market === 'CRYPTO' ? [
        `💣 [블랙스완] ${s.name}, 프로토콜 치명적 취약점 및 대규모 해킹 유출!`,
        `⚠️ [대폭락] ${s.name}, 주요국 전면 거래 금지 및 상장폐지 경보!`,
        `🔻 [신뢰 붕괴] ${s.name} 재단 보유 물량 전량 시장 매도 충격!`
      ] : s.market === 'COMMODITY' ? [
        `💣 [공급 대폭발] ${s.name}, 무한 인공 대량 합성 기술 상용화로 가치 붕괴!`,
        `⚠️ [블랙스완] ${s.name}, 초거대 대체 물질 발견으로 수요 전면 증발!`,
        `🔻 [카르텔 해체] ${s.name} 산지 무제한 증산 선언으로 가격 폭락!`
      ] : [
        `💣 [블랙스완] ${s.name}, 대규모 분식회계 및 핵심 시스템 붕괴 쇼크!`,
        `⚠️ [대폭락] ${s.name}, 주력 사업 전면 중단 및 파산 보호 신청 임박!`,
        `🔻 [오너 리스크] ${s.name} 경영진 횡령 적발 및 거래정지 위기!`
      ];
      return {
        tag: `💣대폭락 -${dropPct}%`,
        isMega: true,
        megaScope: 'STOCK',
        stockId: s.id,
        megaMult: crashMult,
        duration,
        title: pick(crashTitles),
        desc: `${s.name} 가격이 한 달 만에 ${dropPct}% 폭락하며 ${duration}개월간 약세 여진이 이어집니다.`
      };
    }

    function resolveStoryStage(story, stock) {
      const s = stock || getStock(story.stockId);
      if (!s) return null;

      if (story.arcKey === 'BIO_DRUG') {
        if (story.stage === 0) {
          return {
            tag: '연쇄 1/3', isStory: true, stockId: s.id, delta: 0.045 + Math.random() * 0.03,
            title: `${s.name}, 차세대 표적 신약 글로벌 임상 1상 돌입 공시`,
            desc: '초기 파이프라인 가치가 부각되고 있습니다. 수개월 내 중간 데이터 발표가 예고되어 있습니다.'
          };
        } else if (story.stage === 1) {
          const ok = Math.random() < 0.72;
          if (!ok) story.terminated = true;
          return ok ? {
            tag: '연쇄 2/3', isStory: true, stockId: s.id, delta: 0.09 + Math.random() * 0.05,
            title: `${s.name}, 임상 2상 중간 결과 "유의미한 약효" 확인`,
            desc: '최종 품목허가 승인 기대감이 치솟으며 후속 최종 발표에 시장의 이목이 쏠립니다.'
          } : {
            tag: '연쇄 종결', isStory: true, stockId: s.id, delta: -(0.12 + Math.random() * 0.06),
            title: `${s.name}, 임상 2상 안전성 권고로 투약 잠정 중단`,
            desc: '예상치 못한 부작용 보고로 신약 프로젝트가 중단되며 실망 매물이 쏟아집니다.'
          };
        } else {
          const win = Math.random() < 0.65;
          story.terminated = true;
          return win ? {
            tag: '연쇄 완결', isStory: true, stockId: s.id, delta: 0.18 + Math.random() * 0.09,
            title: `🎉 ${s.name}, 글로벌 품목허가 최종 승인 획득!`,
            desc: '수년간의 연구개발이 결실을 맺으며 상한가급 폭등세가 나타납니다.'
          } : {
            tag: '연쇄 완결', isStory: true, stockId: s.id, delta: -(0.17 + Math.random() * 0.08),
            title: `${s.name}, 최종 품목허가 보완 요구(CRL) 수령`,
            desc: '최종 관문 문턱에서 추가 자료 보완을 요구받으며 주가가 급락합니다.'
          };
        }
      }

      if (story.arcKey === 'MA_CONFLICT') {
        if (story.stage === 0) {
          return {
            tag: '연쇄 1/3', isStory: true, stockId: s.id, delta: 0.055 + Math.random() * 0.035,
            title: `해외 행동주의 펀드, ${s.name} 지분 5.1% 대량보유 공시`,
            desc: '단순 투자 목적을 넘어 경영권 참여 가능성까지 거론되며 주가가 들썩입니다.'
          };
        } else if (story.stage === 1) {
          return {
            tag: '연쇄 2/3', isStory: true, stockId: s.id, delta: 0.09 + Math.random() * 0.06,
            title: `${s.name} 경영권 분쟁 본격화 — 공개매수·표 대결 예고`,
            desc: '대주주와 펀드 측의 지분 확보 경쟁이 불붙으며 주가 변동성이 극대화됩니다.'
          };
        } else {
          const win = Math.random() < 0.6;
          story.terminated = true;
          return win ? {
            tag: '연쇄 완결', isStory: true, stockId: s.id, delta: 0.16 + Math.random() * 0.08,
            title: `🤝 ${s.name}, 우호적 M&A 및 지배구조 개편 합의 타결`,
            desc: '경영권 프리미엄과 주주환원 기대감이 반영되며 주가가 급등합니다.'
          } : {
            tag: '연쇄 완결', isStory: true, stockId: s.id, delta: -(0.13 + Math.random() * 0.07),
            title: `${s.name} 인수 협상 최종 결렬 — 대량 매물 출회 우려`,
            desc: '지분 분쟁이 합의 없이 끝나며 단기 차익 매물이 쏟아집니다.'
          };
        }
      }

      if (story.arcKey === 'METAPHYSICS_ARC') {
        if (story.stage === 0) {
          return {
            tag: '연쇄 1/3', isStory: true, stockId: s.id, delta: 0.06 + Math.random() * 0.04,
            title: `✨ ${s.name}, 초공간 인과율 게이트 1차 점화 성공`,
            desc: '기존 물리 법칙을 뛰어넘는 에너지 효율이 관측되며 시장의 시선이 쏠립니다.'
          };
        } else if (story.stage === 1) {
          return {
            tag: '연쇄 2/3', isStory: true, stockId: s.id, delta: 0.11 + Math.random() * 0.06,
            title: `✨ ${s.name}, 차원 안정화 임계점 돌파 — 상용화 초읽기`,
            desc: '양자·에테르 융합 출력이 안정 궤도에 오르며 글로벌 기관 자금이 몰립니다.'
          };
        } else {
          const win = Math.random() < 0.62;
          story.terminated = true;
          return win ? {
            tag: '연쇄 완결', isStory: true, stockId: s.id, delta: 0.21 + Math.random() * 0.08,
            title: `🌌 ${s.name}, 은하간 초광속 물류·에너지 네트워크 정식 승인!`,
            desc: '형이상물리 산업의 신기원이 열리며 상한가 랠리가 펼쳐집니다.'
          } : {
            tag: '연쇄 완결', isStory: true, stockId: s.id, delta: -(0.18 + Math.random() * 0.09),
            title: `⚠️ ${s.name}, 국소 시공간 균열 발생으로 프로젝트 전면 봉인`,
            desc: '예측 불가능한 엔트로피 폭주로 인해 투자자들이 일제히 투매에 나섭니다.'
          };
        }
      }

      if (story.arcKey === 'DATING_2D_ARC') {
        if (story.stage === 0) {
          return {
            tag: '연쇄 1/3', isStory: true, stockId: s.id, delta: 0.07 + Math.random() * 0.04,
            title: `💘 ${s.name}, 감성 튜링테스트 만점 돌파 — 버추얼 연애 혁명 예고`,
            desc: '실제 인간을 능가하는 공감 능력으로 사전예약자가 폭주하고 있습니다.'
          };
        } else if (story.stage === 1) {
          return {
            tag: '연쇄 2/3', isStory: true, stockId: s.id, delta: 0.12 + Math.random() * 0.06,
            title: `💘 ${s.name}, 글로벌 동시접속 커플 5,000만 쌍 돌파!`,
            desc: '유료 선물·프리미엄 데이트 매출이 폭발하며 어닝 서프라이즈가 기정사실화됩니다.'
          };
        } else {
          const win = Math.random() < 0.78;
          story.terminated = true;
          return win ? {
            tag: '연쇄 완결', isStory: true, stockId: s.id, delta: 0.22 + Math.random() * 0.07,
            title: `💍 ${s.name}, 디지털 동반자 법제화 및 홀로그램 결혼식 정식 인가!`,
            desc: '전 세계적 신드롬과 함께 이차원 데이팅 섹터의 역사적 대폭등이 시작됩니다.'
          } : {
            tag: '연쇄 완결', isStory: true, stockId: s.id, delta: -(0.10 + Math.random() * 0.05),
            title: `${s.name}, 서버 증설 비용 급증에 따른 단기 수익성 조정`,
            desc: '폭발적인 접속자 증가로 일시적 비용 부담이 부각되며 숨 고르기에 들어갑니다.'
          };
        }
      }

      // BIG_DEAL
      if (story.stage === 0) {
        return {
          tag: '연쇄 1/3', isStory: true, stockId: s.id, delta: 0.04 + Math.random() * 0.03,
          title: `${s.name}, 글로벌 톱티어 고객사와 비밀유지계약(NDA) 체결설`,
          desc: '조 단위 대형 수주 가능성이 시장에 돌며 저점 매수세가 유입됩니다.'
        };
      } else if (story.stage === 1) {
        return {
          tag: '연쇄 2/3', isStory: true, stockId: s.id, delta: 0.075 + Math.random() * 0.045,
          title: `${s.name}, ${story.dealScale} 장기 공급 투자의향서(LOI) 교환 확인`,
          desc: '본계약 체결이 임박했다는 소식에 기관 매수세가 강하게 들어옵니다.'
        };
      } else {
        const win = Math.random() < 0.7;
        story.terminated = true;
        return win ? {
          tag: '연쇄 완결', isStory: true, stockId: s.id, delta: 0.15 + Math.random() * 0.07,
          title: `🚀 ${s.name}, ${story.dealScale} 규모 본계약 최종 서명 공시!`,
          desc: '대규모 수주가 공식 확정되며 향후 몇 년간의 실적 성장이 보장되었습니다.'
        } : {
          tag: '연쇄 완결', isStory: true, stockId: s.id, delta: -(0.12 + Math.random() * 0.06),
          title: `${s.name}, 고객사 투자 축소로 본계약 체결 무기한 연기`,
          desc: '기대했던 대형 수주가 미뤄지며 실망 매물이 출회됩니다.'
        };
      }
    }

