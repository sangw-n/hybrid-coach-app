import React, { useState, useEffect } from 'react';
import { 
  Activity, ClipboardList, MessageSquare, CheckCircle2, Circle, 
  TrendingDown, TrendingUp, AlertCircle, ChevronDown, ChevronUp, Map, Copy
} from 'lucide-react';

// 로컬 스토리지 커스텀 훅 (데이터 영구 저장용)
function useLocalStorage(key, initialValue) {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.log(error);
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue));
    } catch (error) {
      console.log(error);
    }
  }, [key, storedValue]);

  return [storedValue, setStoredValue];
}

export default function App() {
  const [activeTab, setActiveTab] = useLocalStorage('activeTab', 'weekly');
  const [currentWeek, setCurrentWeek] = useLocalStorage('currentWeek', 1);
  const [expandedDays, setExpandedDays] = useState({});
  const [copySuccess, setCopySuccess] = useState(false);
  
  // 상태: 인바디 및 피드백 기록 (주차별로 관리)
  const [logData, setLogData] = useLocalStorage('logData', { weight: '', muscle: '', fat: '', feedback: '' });
  const [coachMessage, setCoachMessage] = useLocalStorage('coachMessage', null);

  // 4주 마스터 플랜 데이터 세팅 (상세 내용 포함)
  const [plan, setPlan] = useLocalStorage('hybridPlan', {
    1: {
      theme: "영점 조절 및 빈도 적응", goal: "발목 컨디션 체크 & 존2 방어",
      days: [
        { id: '1-mon', day: '월', type: 'weight', label: '상체 1차 (PT)', desc: '코어 세팅 및 상체 비대', done: false, details: ["• PT 세션 진행 (자세 교정 및 코어 세팅)", "• 가슴, 등, 이두 위주 훈련", "• 🚨 유산소는 절대 금지 (신경계 휴식)"] },
        { id: '1-tue', day: '화', type: 'run', label: '신경계 깨우기 (스피드)', desc: '35분 Z2 + 100m 질주 4세트', done: false, details: ["• 0~35분: 존2 조깅 (심박 146~161 방어)", "• 35~40분: 100m 질주(타겟 4:00~4:10/km) + 100m 걷기 4세트", "• 💡 회복 시 심박수 130 이하로 떨어질 때까지 걷기"] },
        { id: '1-wed', day: '수', type: 'weight', label: '하체 1차', desc: '어깨, 하체, 삼두 (밀도 있게)', done: false, details: ["• 어깨, 하체, 삼두 훈련", "• 평일 야근 고려 50분 이내 짧고 밀도있게", "• 🚨 운동 직후 러닝 금지"] },
        { id: '1-thu', day: '목', type: 'run', label: '회복 러닝', desc: '45분 100% Z2 조깅', done: false, details: ["• 45분간 오직 심박수(146~161)만 보며 달리기", "• 하체 웨이트 피로물질 산소로 태우기"] },
        { id: '1-fri', day: '금', type: 'rest', label: '완전 휴식', desc: '프로젝트 멘탈 회복', done: false, details: ["• 달리기/웨이트 전면 금지", "• 주말 롱런 대비 영양 100% 충전"] },
        { id: '1-sat', day: 'hybrid', label: '오전 롱런 / 오후 상체', desc: '60분 롱런 + 상체 2차', done: false, details: ["• [오전] 60분 롱런: 페이스 6:00~6:30 여유롭게", "• [식사 및 6시간 이상 휴식]", "• [오후] 가슴, 등, 이두 2차 타격"] },
        { id: '1-sun', day: 'weight', label: '하체 2차', desc: '네거티브 집중 타격', done: false, details: ["• 어깨, 하체, 삼두 2차 타격", "• 이완 시 3초 버티기 집중"] },
      ]
    },
    2: {
      theme: "유산소 볼륨 및 중량 돌파", goal: "롱런 70분 확장 / 메인 중량 5% UP",
      days: [
        { id: '2-mon', day: '월', type: 'weight', label: '상체 1차 (PT)', desc: '가슴, 등, 이두 타격', done: false, details: ["• PT 및 상체 개인 운동"] },
        { id: '2-tue', day: '화', type: 'run', label: '스피드 러닝', desc: '35분 Z2 + 100m 질주 5세트', done: false, details: ["• 질주 세트수 1회 증가 (총 5세트)", "• 타겟 페이스 4:00~4:10"] },
        { id: '2-wed', day: '수', type: 'weight', label: '하체 1차 (과부하)', desc: '메인 운동 중량 5% UP', done: false, details: ["• 메인 하체 운동 중량 5% 증량 도전"] },
        { id: '2-thu', day: '목', type: 'run', label: '회복 러닝', desc: '45분 Z2 조깅', done: false, details: ["• 하체 근육통 이겨내며 45분 유지"] },
        { id: '2-fri', day: '금', type: 'rest', label: '완전 휴식', desc: '영양 흡수 및 관절 휴식', done: false, details: ["• 완전 휴식"] },
        { id: '2-sat', day: 'hybrid', label: '오전 롱런 / 오후 상체', desc: '70분 롱런 + 상체 2차', done: false, details: ["• [오전] 70분 롱런 (시간 10분 증가)", "• [오후] 가슴, 등, 이두 타격"] },
        { id: '2-sun', day: 'weight', label: '하체 2차', desc: '네거티브 타격', done: false, details: ["• 어깨, 하체, 삼두 집중 타격"] },
      ]
    },
    3: {
      theme: "역치 확장 및 네거티브 극대화", goal: "400m 인터벌 도입 / 웨이트 TUT(3초) 적용",
      days: [
        { id: '3-mon', day: '월', type: 'weight', label: '상체 1차', desc: '이완 시 3초 버티기', done: false, details: ["• 상체 전 종목 내릴 때 3초 버티기(TUT) 적용"] },
        { id: '3-tue', day: '화', type: 'run', label: '400m 인터벌 x 6', desc: '타겟 4:05 페이스', done: false, details: ["• 400m (4:05 페이스) + 200m 걷기 x 6세트"] },
        { id: '3-wed', day: '수', type: 'weight', label: '하체 1차', desc: '이완 시 3초 버티기', done: false, details: ["• 하체 전 종목 내릴 때 3초 버티기 적용"] },
        { id: '3-thu', day: '목', type: 'run', label: '회복 러닝', desc: '50분 Z2 (젖산 털기)', done: false, details: ["• 시간 5분 증가. 심박 146~161 철저 방어"] },
        { id: '3-fri', day: '금', type: 'rest', label: '완전 휴식', desc: '디로딩 주간 준비', done: false, details: ["• 완전 휴식"] },
        { id: '3-sat', day: 'hybrid', label: '오전 롱런 / 오후 상체', desc: '75분 롱런 + 상체 2차', done: false, details: ["• [오전] 75분 롱런 (가장 긴 훈련)", "• [오후] 상체 2차 타격"] },
        { id: '3-sun', day: 'weight', label: '하체 2차', desc: '이완 시 3초 버티기', done: false, details: ["• 하체 2차 타격"] },
      ]
    },
    4: {
      theme: "디로딩 및 5km 한계 돌파", goal: "웨이트 볼륨 축소 / 5km Sub-24 돌파!",
      days: [
        { id: '4-mon', day: '월', type: 'weight', label: '상체 1차 (디로딩)', desc: '세트 수 절반 축소', done: false, details: ["• 내일 5km TT를 위해 세트 수 절반으로 축소"] },
        { id: '4-tue', day: '화', type: 'run', label: '🔥 5km TT 측정', desc: '기존 PB(26:38) 완벽 박살', done: false, details: ["• 1km 웜업 후 5km 전력 질주", "• 목표: 22~23분대 진입 (Sub-24)"] },
        { id: '4-wed', day: '수', type: 'weight', label: '하체 1차 (디로딩)', desc: '세트 수 절반 축소', done: false, details: ["• 5km TT 여파로 관절 보호. 세트 수 축소"] },
        { id: '4-thu', day: '목', type: 'run', label: '초경량 회복 러닝', desc: '40분 Z1~Z2', done: false, details: ["• 아주 가볍게 40분 러닝. 145bpm 이하 권장"] },
        { id: '4-fri', day: '금', type: 'rest', label: '완전 휴식', desc: '측정 후 완전 회복', done: false, details: ["• 완전 휴식"] },
        { id: '4-sat', day: 'hybrid', label: '오전 롱런 / 오후 상체', desc: '50분 축소 롱런 + 상체', done: false, details: ["• [오전] 50분으로 시간 축소하여 하체 휴식", "• [오후] 상체 2차 타격"] },
        { id: '4-sun', day: 'weight', label: '하체 2차', desc: '관절/인대 휴식 주간', done: false, details: ["• 가볍게 펌핑 위주로 하체 타격 후 1달차 종료"] },
      ]
    }
  });

  const toggleTask = (weekId, dayId, e) => {
    e.stopPropagation();
    setPlan(prev => {
      const newPlan = { ...prev };
      const dayIndex = newPlan[weekId].days.findIndex(d => d.id === dayId);
      newPlan[weekId].days[dayIndex].done = !newPlan[weekId].days[dayIndex].done;
      return newPlan;
    });
  };

  const toggleExpand = (dayId) => {
    setExpandedDays(prev => ({ ...prev, [dayId]: !prev[dayId] }));
  };

  const getProgress = (weekId) => {
    const total = plan[weekId].days.length;
    const done = plan[weekId].days.filter(d => d.done).length;
    return Math.round((done / total) * 100);
  };

  // 💡 진짜 핵심: Gemini AI(나)에게 보낼 데이터를 클립보드에 복사하는 기능
  const exportToGemini = () => {
    const progress = getProgress(currentWeek);
    const reportText = `
[주간 훈련 리포트 - Week ${currentWeek}]
- 훈련 달성률: ${progress}%
- 체중: ${logData.weight || '미입력'} kg
- 골격근량: ${logData.muscle || '미입력'} kg
- 체지방률: ${logData.fat || '미입력'} %

[코멘트 및 피드백]
${logData.feedback || '특이사항 없음'}

💡 제미나이(AI) 코치님, 위 데이터를 분석해서 피드백을 주시고, 필요한 경우 다음 주차 훈련(또는 5주차) 일정을 업데이트 해주세요!
    `.trim();

    // 클립보드에 복사 로직 (iOS 사파리 완벽 지원)
    const textArea = document.createElement("textarea");
    textArea.value = reportText;
    document.body.appendChild(textArea);
    textArea.select();
    try {
      document.execCommand('copy');
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 3000);
    } catch (err) {
      alert("복사에 실패했습니다. 수동으로 복사해주세요.");
    }
    document.body.removeChild(textArea);
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20 font-sans text-gray-900 max-w-md mx-auto shadow-xl relative overflow-hidden flex flex-col">
      
      {/* iOS Status Bar & Header Area */}
      <div className="pt-8 pb-4 px-6 bg-gradient-to-r from-blue-900 to-gray-900 text-white rounded-b-3xl shadow-lg z-10">
        <div className="flex justify-between items-center mb-1">
          <span className="bg-blue-500/30 text-blue-100 text-xs font-bold px-2 py-1 rounded-full border border-blue-400/50">Phase 1</span>
          <span className="text-sm font-medium text-blue-200">Total 4 Weeks</span>
        </div>
        <h1 className="text-2xl font-black tracking-tight mt-1">Hybrid Coach</h1>
        <p className="text-xs text-blue-200 mt-1 opacity-80">10월 Sub-42 & 12월 체지방 13% Project</p>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto px-5 pt-6 pb-6">
        
        {/* TAB 1: 주간 훈련 플랜 */}
        {activeTab === 'weekly' && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
            {/* Week Selector */}
            <div className="flex gap-2 mb-5 overflow-x-auto pb-2 scrollbar-hide">
              {[1, 2, 3, 4].map(w => (
                <button 
                  key={w} onClick={() => setCurrentWeek(w)}
                  className={`flex-shrink-0 px-4 py-2 rounded-xl text-sm font-bold transition-all ${currentWeek === w ? 'bg-blue-900 text-white shadow-md' : 'bg-white text-gray-500 border border-gray-200'}`}
                >
                  Week {w}
                </button>
              ))}
            </div>

            <div className="mb-4">
              <h2 className="text-lg font-bold text-gray-800 flex flex-col">
                {plan[currentWeek].theme}
                <span className="text-sm font-normal text-blue-600 mt-1">🎯 {plan[currentWeek].goal}</span>
              </h2>
            </div>
            
            {/* Progress Bar */}
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 mb-6">
              <div className="flex justify-between text-sm mb-2 font-bold">
                <span className="text-gray-600">주간 달성률</span>
                <span className="text-blue-600">{getProgress(currentWeek)}%</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-2.5">
                <div className="bg-blue-600 h-2.5 rounded-full transition-all duration-500 ease-out" style={{ width: `${getProgress(currentWeek)}%` }}></div>
              </div>
            </div>

            {/* Daily Tasks with Accordion */}
            <div className="space-y-3">
              {plan[currentWeek].days.map((day) => (
                <div key={day.id} className="bg-white rounded-2xl shadow-sm border border-blue-100 overflow-hidden transition-all">
                  <div onClick={() => toggleExpand(day.id)} className={`flex items-center p-4 cursor-pointer ${day.done ? 'bg-gray-50 opacity-70' : ''}`}>
                    <div className="mr-4 z-10" onClick={(e) => toggleTask(currentWeek, day.id, e)}>
                      {day.done ? <CheckCircle2 className="w-7 h-7 text-blue-500" /> : <Circle className="w-7 h-7 text-gray-300" />}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-[11px] font-black px-2 py-0.5 rounded ${day.type === 'run' ? 'bg-green-100 text-green-700' : day.type === 'weight' ? 'bg-red-100 text-red-700' : day.type === 'hybrid' ? 'bg-purple-100 text-purple-700' : 'bg-gray-200 text-gray-700'}`}>
                          {day.day}
                        </span>
                        <span className={`font-bold text-[15px] ${day.done ? 'text-gray-500 line-through' : 'text-gray-900'}`}>{day.label}</span>
                      </div>
                      <p className={`text-xs font-medium ${day.done ? 'text-gray-400' : 'text-gray-600'}`}>{day.desc}</p>
                    </div>
                    <div className="ml-2 text-gray-400">
                      {expandedDays[day.id] ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                    </div>
                  </div>
                  {expandedDays[day.id] && (
                    <div className="bg-blue-50/50 p-4 pt-2 pb-5 border-t border-gray-100 text-sm font-medium text-gray-700 space-y-2">
                      {day.details.map((detail, idx) => (
                        <p key={idx} className={detail.includes("🚨") || detail.includes("🔥") ? "text-red-600 font-bold" : ""}>{detail}</p>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: 전체 플랜 & 가이드 (Macro & Rules) */}
        {activeTab === 'macro' && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-300 space-y-6">
            <div>
              <h2 className="text-lg font-black text-gray-900 mb-3 border-b-2 border-gray-900 pb-2">🗺️ 4주 마스터플랜 한눈에 보기</h2>
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 space-y-4">
                {[1, 2, 3, 4].map(w => (
                  <div key={w} className="flex gap-3 items-start border-b border-gray-50 last:border-0 pb-3 last:pb-0">
                    <div className="bg-blue-900 text-white font-black text-xs px-2 py-1 rounded mt-0.5">W{w}</div>
                    <div>
                      <p className="font-bold text-sm text-gray-900">{plan[w].theme}</p>
                      <p className="text-xs text-blue-600 font-medium mt-0.5">{plan[w].goal}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h2 className="text-lg font-black text-gray-900 mb-3 border-b-2 border-gray-900 pb-2">🥩 3대 영양 & 타이밍 룰</h2>
              <div className="grid grid-cols-1 gap-3">
                <div className="bg-red-50 p-4 rounded-xl border border-red-100">
                  <h3 className="font-bold text-red-900 text-sm mb-1 flex items-center">1. 단백질 160g 사수</h3>
                  <p className="text-xs text-gray-700 font-medium">4끼(식사3+쉐이크1)로 40g씩 쪼개어 섭취.</p>
                </div>
                <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                  <h3 className="font-bold text-blue-900 text-sm mb-1">2. 탄수화물 (로켓 연료)</h3>
                  <p className="text-xs text-gray-700 font-medium">고강도/하체 날은 1.5배, 휴식일엔 절반으로.</p>
                </div>
                <div className="bg-green-50 p-4 rounded-xl border border-green-100">
                  <h3 className="font-bold text-green-900 text-sm mb-1">3. 채소 (천연 소염제)</h3>
                  <p className="text-xs text-gray-700 font-medium">끼니마다 주먹 크기 필수. 인대 염증 방지.</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: 기록 및 AI 연동 (Log & Export) */}
        {activeTab === 'log' && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
            <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
              <span className="text-2xl mr-2">📊</span> 주간 데이터 기록
            </h2>
            
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 mb-6">
              <h3 className="text-sm font-bold text-gray-700 mb-3 border-b pb-2">인바디 기록 (Week {currentWeek})</h3>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs text-gray-500 mb-1 font-medium">체중 (kg)</label>
                  <input type="number" className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2 text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none transition" placeholder="79.6" value={logData.weight} onChange={(e) => setLogData({...logData, weight: e.target.value})} />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1 font-medium">골격근 (kg)</label>
                  <input type="number" className="w-full bg-blue-50 border border-blue-100 text-blue-700 rounded-lg p-2 text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none transition" placeholder="34.6" value={logData.muscle} onChange={(e) => setLogData({...logData, muscle: e.target.value})} />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1 font-medium">체지방 (%)</label>
                  <input type="number" className="w-full bg-red-50 border border-red-100 text-red-700 rounded-lg p-2 text-sm font-bold focus:ring-2 focus:ring-red-500 outline-none transition" placeholder="24.0" value={logData.fat} onChange={(e) => setLogData({...logData, fat: e.target.value})} />
                </div>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 mb-6">
              <h3 className="text-sm font-bold text-gray-700 mb-3 border-b pb-2">주관적 컨디션 피드백</h3>
              <textarea 
                className="w-full bg-gray-50 border border-gray-200 rounded-lg p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition resize-none h-32" 
                placeholder="발목 통증, 근육통, 훈련 달성 소감을 적어주세요."
                value={logData.feedback}
                onChange={(e) => setLogData({...logData, feedback: e.target.value})}
              ></textarea>
            </div>

            <div className="bg-blue-900 text-white p-6 rounded-2xl shadow-lg relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-10"><MessageSquare className="w-24 h-24" /></div>
              <h3 className="font-bold mb-2 flex items-center gap-2"><Activity className="w-5 h-5"/> AI 코치(Gemini)에게 보고하기</h3>
              <p className="text-xs text-blue-200 mb-5 leading-relaxed">
                입력하신 데이터를 복사하여 카카오톡이나 채팅창에 붙여넣어주세요. 코치가 분석 후 다음 주 일정을 업데이트 해드립니다.
              </p>
              
              <button 
                onClick={exportToGemini}
                className={`w-full font-bold py-4 rounded-xl shadow-lg transition flex justify-center items-center gap-2 ${copySuccess ? 'bg-green-500 text-white' : 'bg-white text-blue-900 active:scale-95'}`}
              >
                {copySuccess ? <><CheckCircle2 className="w-5 h-5" /> 복사 완료! 채팅창에 붙여넣으세요</> : <><Copy className="w-5 h-5" /> 리포트 데이터 복사하기</>}
              </button>
            </div>
          </div>
        )}

      </div>

      {/* Bottom Navigation (3 Tabs) */}
      <div className="absolute bottom-0 w-full bg-white border-t border-gray-200 flex justify-around items-center px-2 py-3 pb-6 z-20">
        <button onClick={() => setActiveTab('weekly')} className={`flex flex-col items-center gap-1 transition w-1/3 ${activeTab === 'weekly' ? 'text-blue-900' : 'text-gray-400 hover:text-gray-600'}`}>
          <ClipboardList className={`w-6 h-6 ${activeTab === 'weekly' ? 'stroke-[2.5px]' : 'stroke-2'}`} />
          <span className={`text-[10px] ${activeTab === 'weekly' ? 'font-black' : 'font-bold'}`}>주간플랜</span>
        </button>
        <button onClick={() => setActiveTab('macro')} className={`flex flex-col items-center gap-1 transition w-1/3 ${activeTab === 'macro' ? 'text-blue-900' : 'text-gray-400 hover:text-gray-600'}`}>
          <Map className={`w-6 h-6 ${activeTab === 'macro' ? 'stroke-[2.5px]' : 'stroke-2'}`} />
          <span className={`text-[10px] ${activeTab === 'macro' ? 'font-black' : 'font-bold'}`}>가이드/룰</span>
        </button>
        <button onClick={() => setActiveTab('log')} className={`flex flex-col items-center gap-1 transition w-1/3 ${activeTab === 'log' ? 'text-blue-900' : 'text-gray-400 hover:text-gray-600'}`}>
          <MessageSquare className={`w-6 h-6 ${activeTab === 'log' ? 'stroke-[2.5px]' : 'stroke-2'}`} />
          <span className={`text-[10px] ${activeTab === 'log' ? 'font-black' : 'font-bold'}`}>기록 & AI</span>
        </button>
      </div>
    </div>
  );
}