/* 표본 — 모두 가상 기관(한빛구청 기획조정실)의 가상 업무 목록입니다. 실존 업무와 관계가 없습니다. */

const BAD_KO = `업무ID,업무명,수행단계,산출형태,의사결정,권리·의무,예산·계약,감사·분쟁,이력·재현,등록번호,등록일,보존기간,보관위치,담당자
RK-01,2026년 청년정책 기본계획 수립,기획,전자문서,예,아니오,예,중,예,RK-2026-0118,2026-03-14,영구,기록관 서고,김서연
RK-02,공원 관리 용역 계약 체결,집행,전자문서,예,예,예,상,예,RK-2026-0204,2026-05-02,10년,기록관 서고,박준호
RK-03,도로점용 허가 처분,집행,전자문서,예,예,아니오,중,예,RK-2026-0301,2026-07-19,1년,,이하늘
RK-04,재개발 구역 지정 협의,집행,메신저,예,예,아니오,상,예,,,,,오세훈
RK-05,부서 주간회의 메모,집행,메신저,아니오,아니오,아니오,하,예,,,,,정민지
RK-06,기관 홍보 리플릿 제작,평가,문서,아니오,아니오,아니오,하,아니오,,,,,최유진
RK-07,2025년 예산 재배정 결과,집행,전자문서,예,아니오,예,중,예,RK-2025-0887,,5년,부서 캐비닛,한지우
RK-08,직원 워크숍 사진,평가,사진,아니오,아니오,아니오,하,아니오,RK-2026-0410,2026-10-02,1년,공유드라이브,한지우
RK-09,2026년 하반기 사업비 집행 계획,기획,구두,예,아니오,예,중,예,,,,,정민지`;

const CLEAN_KO = `업무ID,업무명,수행단계,산출형태,의사결정,권리·의무,예산·계약,감사·분쟁,이력·재현,등록번호,등록일,보존기간,보관위치,담당자
CV-01,2026년 청년정책 기본계획 수립,기획,전자문서,예,아니오,예,중,예,CV-2026-0118,2026-03-14,영구,기록관 서고,김서연
CV-02,공원 관리 용역 계약 체결,집행,전자문서,예,예,예,상,예,CV-2026-0204,2026-05-02,10년,기록관 서고,박준호
CV-03,도로점용 허가 처분,집행,전자문서,예,예,아니오,중,예,CV-2026-0301,2026-07-19,5년,기록관 서고,이하늘
CV-04,재개발 구역 지정 협의,집행,전자문서,예,예,아니오,상,예,CV-2026-0355,2026-08-01,5년,기록관 서고,오세훈
CV-05,부서 주간회의 메모,집행,전자문서,아니오,아니오,아니오,하,예,CV-2026-0390,2026-08-22,3년,기록관 서고,정민지
CV-06,기관 홍보 리플릿 제작,평가,문서,아니오,아니오,아니오,하,아니오,,,,,최유진
CV-07,2025년 예산 재배정 결과,집행,전자문서,예,아니오,예,중,예,CV-2025-0887,2025-12-20,5년,부서 캐비닛,한지우
CV-08,직원 워크숍 사진,평가,사진,아니오,아니오,아니오,하,아니오,,,,,한지우`;

const BAD_EN = `Task ID,Task,Stage,Output,Decision,Rights,Budget,Audit,History,Register no,Registered,Retention,Storage,Owner
RK-01,2026 youth policy master plan,Planning,Electronic,Yes,No,Yes,Medium,Yes,RK-2026-0118,2026-03-14,Permanent,Archives stack,Kim Seo-yeon
RK-02,Park maintenance service contract,Delivery,Electronic,Yes,Yes,Yes,High,Yes,RK-2026-0204,2026-05-02,10 years,Archives stack,Park Jun-ho
RK-03,Road occupancy permit decision,Delivery,Electronic,Yes,Yes,No,Medium,Yes,RK-2026-0301,2026-07-19,1 year,,Lee Ha-neul
RK-04,Redevelopment zone designation talks,Delivery,Messenger,Yes,Yes,No,High,Yes,,,,,Oh Se-hun
RK-05,Weekly team meeting note,Delivery,Messenger,No,No,No,Low,Yes,,,,,Jung Min-ji
RK-06,Agency brochure production,Evaluation,Paper,No,No,No,Low,No,,,,,Choi Yu-jin
RK-07,2025 budget reallocation result,Delivery,Electronic,Yes,No,Yes,Medium,Yes,RK-2025-0887,,5 years,Team cabinet,Han Ji-woo
RK-08,Staff workshop photos,Evaluation,Photo,No,No,No,Low,No,RK-2026-0410,2026-10-02,1 year,Shared drive,Han Ji-woo
RK-09,H2 2026 project spending plan,Planning,Oral,Yes,No,Yes,Medium,Yes,,,,,Jung Min-ji`;

const CLEAN_EN = `Task ID,Task,Stage,Output,Decision,Rights,Budget,Audit,History,Register no,Registered,Retention,Storage,Owner
CV-01,2026 youth policy master plan,Planning,Electronic,Yes,No,Yes,Medium,Yes,CV-2026-0118,2026-03-14,Permanent,Archives stack,Kim Seo-yeon
CV-02,Park maintenance service contract,Delivery,Electronic,Yes,Yes,Yes,High,Yes,CV-2026-0204,2026-05-02,10 years,Archives stack,Park Jun-ho
CV-03,Road occupancy permit decision,Delivery,Electronic,Yes,Yes,No,Medium,Yes,CV-2026-0301,2026-07-19,5 years,Archives stack,Lee Ha-neul
CV-04,Redevelopment zone designation talks,Delivery,Electronic,Yes,Yes,No,High,Yes,CV-2026-0355,2026-08-01,5 years,Archives stack,Oh Se-hun
CV-05,Weekly team meeting note,Delivery,Electronic,No,No,No,Low,Yes,CV-2026-0390,2026-08-22,3 years,Archives stack,Jung Min-ji
CV-06,Agency brochure production,Evaluation,Paper,No,No,No,Low,No,,,,,Choi Yu-jin
CV-07,2025 budget reallocation result,Delivery,Electronic,Yes,No,Yes,Medium,Yes,CV-2025-0887,2025-12-20,5 years,Team cabinet,Han Ji-woo
CV-08,Staff workshop photos,Evaluation,Photo,No,No,No,Low,No,,,,,Han Ji-woo`;

export const SAMPLE_BAD_KO = BAD_KO;
export const SAMPLE_CLEAN_KO = CLEAN_KO;
export const SAMPLE_BAD_EN = BAD_EN;
export const SAMPLE_CLEAN_EN = CLEAN_EN;

export function sample(kind, lang = "ko") {
  const en = lang === "en";
  if (kind === "clean") return en ? CLEAN_EN : CLEAN_KO;
  return en ? BAD_EN : BAD_KO;
}
