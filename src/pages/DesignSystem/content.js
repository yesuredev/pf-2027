export const sections = ["Background","Strategy","Foundations","Accessibility","Theming","Components"];

export const background = [
  "이 프로젝트는 지금의 내가 생각하고 일하는 방식을 더 잘 반영하는 포트폴리오로 다시 디자인하자는 단순한 목표에서 시작했습니다. 이전 버전도 제 역할을 충분히 해내고 있었지만, 사이트 자체가 완성된 작업을 담아두는 그릇에 머무르지 않고, 제가 디자인을 어떻게 해나가는지를 더 분명하게 보여주는 사례가 되길 바랐습니다.",
  "좀 더 구체적으로는, 완성도 높은 최종 화면만으로는 놓치기 쉬운 부분들을 보여주고 싶었습니다. 시스템을 어떻게 고민하는지, 어떤 판단을 거쳐 디자인을 결정하는지, 각 페이지가 어떻게 서로 연결되는지, 그리고 비주얼 디자인이 프론트엔드 구현으로 어떻게 이어지는지 말이죠. 그러다 보니 포트폴리오 리디자인 자체가 하나의 의미 있는 프로젝트가 되었습니다. 포트폴리오가 결과물뿐 아니라 그 결과에 이르는 과정까지 전달해야 했기 때문입니다.",
  "처음부터 이 작업이 단순한 비주얼 리프레시에 그치지 않을 거라고 생각했습니다. 명확한 비주얼 언어와 재사용 가능한 디자인 시스템을 갖추고, 디자인에 담긴 논리를 평면적으로 단순화하지 않고 그대로 살리는 프론트엔드 구현을 통해 포트폴리오를 하나의 제품처럼 만들고 싶었습니다."
];

export const strategy = [
  "디자인을 시작하기 전에 캐나다와 미국의 프로덕트 디자이너들이 만든 포트폴리오를 폭넓게 살펴봤습니다. 각 사이트의 홈페이지와 상세 프로젝트 페이지를 하나 이상 확인하며 레이아웃, 타이포그래피, 색상, 프로젝트 사례 구성, 글쓰기 방식, 내비게이션, 그리고 사이트 전체에서 느껴지는 개성을 살펴봤습니다.",
  "인상적인 사례에는 몇 가지 공통점이 있었습니다. 소개는 간결하고, 비주얼 시스템은 절제되어 있으며, 프로젝트 페이지는 문제에서 결과에 이르는 흐름이 분명했습니다. 작업에 집중할 수 있도록 하면서도 포트폴리오를 만든 사람의 개성이 느껴졌습니다. 그만큼 중요했던 점은 제목과 요약, 리서치, 다이어그램, 회고를 통해 디자인 과정을 드러낸다는 것이었습니다.",
  "이 리서치를 바탕으로 Figma를 열기 전에 다음 원칙들을 정했습니다:"
];

export const principles = [
  "인디고를 중심으로 시각적 위계를 정리하고, 라임을 주요 행동과 강조 요소에 활용합니다.",
  "프로젝트마다 담당 역할과 기여 범위를 명확하게 제시합니다.",
  "섹션 제목과 내비게이션을 활용해 작업과 설명을 쉽게 탐색할 수 있도록 구성합니다.",
  "디자인 결과와 함께 인터랙션의 동작 방식과 구현 의도를 보여줍니다.",
  "타이포그래피와 모션으로 개성을 표현하고, 프로젝트 콘텐츠가 중심이 되도록 구성합니다.",
  "토큰과 재사용 가능한 컴포넌트를 기반으로, 다양한 페이지와 라이트·다크 테마를 일관되게 구현합니다."
];

export const foundations = [
  "이 단계에서는 토큰이 대부분의 기반을 마련했습니다. 먼저 원시값을 담는 프리미티브 토큰을 만들고, 그 값들이 시스템 안에서 어떤 역할을 하는지 정의하는 시맨틱 토큰을 구성했습니다. Figma 변수와 스타일을 기준 정보로 삼았고, 토큰 이름도 막연한 시각적 인상이 아니라 bg/surface, text/primary, border/focus처럼 실제 역할을 바로 알 수 있도록 정했습니다.",
  "이 구조는 컬러에만 적용되지 않았습니다. 타이포그래피, 간격, 모서리 반경, 테두리, 포커스, 그림자까지 모두 이름이 붙은 스케일을 따르도록 해 디자인 파일과 프론트엔드가 같은 용어를 사용하게 했습니다. 각 페이지는 프리미티브 토큰을 직접 참조하지 않고, 시맨틱 계층의 토큰만 사용합니다."
];

export const typography = "영문에는 PP Neue Montreal을, 한글에는 SUIT를 사용했습니다. 강조가 필요한 영문 문구에는 Bodoni Moda를 함께 사용해 주변 텍스트와 구분했습니다.";

export const accessibility = "I treated accessibility as part of the design, not a pass at the end. When I set the color tokens, I checked each text and background pairing against WCAG contrast, so the system starts from legible defaults instead of correcting them later. Dark mode follows the same contrast requirements. The accent shifts from a deeper green in light mode to a bright lime in dark mode, preserving the brand’s character while keeping text readable.";

export const theming = [
  "다크 모드는 나중에 덧붙이는 방식이 아니라, 토큰 단계부터 고려해 설계했습니다. 컴포넌트가 원시 헥스 값 대신 시맨틱 역할에 연결되어 있기 때문에, 두 번째 테마를 지원하는 일은 시맨틱 토큰에 대응하는 값을 정의하고 나머지 시스템이 이를 이어받도록 하는 것으로 해결할 수 있었습니다.",
  "헤더의 테마 버튼으로 라이트 모드와 다크 모드를 전환할 수 있습니다.",
];

export const ramps = [
  { name: "Blue", token: "blue", colors: [["100", "#F3F5FB"], ["200", "#DFE4F7"], ["300", "#BFC8F1"], ["400", "#9BA7E2"], ["500", "#7582D2"], ["600", "#515BB7"], ["700", "#323497"], ["PRMY", "#1A0C6D"], ["900", "#0A053B"]] },
  { name: "Lime", token: "green", colors: [["100", "#EEFFE5"], ["200", "#D2FEB8"], ["300", "#B1FE7C"], ["PRMY", "#8FFF00"], ["500", "#84EB00"], ["600", "#59A201"], ["700", "#407701"], ["800", "#295100"], ["900", "#152E00"]] },
  { name: "Slate", token: "gray-slate", colors: [["100", "#FAFAFB"], ["200", "#F4F4F6"], ["300", "#E1E3EA"], ["400", "#CACDD8"], ["500", "#8891AA"], ["600", "#606B85"], ["700", "#4B5671"], ["800", "#1F304C"], ["900", "#121C2D"]] },
];

export const typeScale = ["heading/h1","heading/h2","heading/h3","heading/h4","heading/label","body/lg","body/md","body/sm"];

export const spacing = [
  ["spacing/xs", 4],
  ["spacing/sm", 8],
  ["spacing/md", 16],
  ["spacing/lg", 24],
  ["spacing/xl", 32],
  ["spacing/2xl", 48],
  ["spacing/3xl", 80],
  ["spacing/4xl", 128],
];

export const contrast = [
  ["text/primary on bg/primary", "15.94:1", "15.94:1"],
  ["text/secondary on bg/primary", "5.33:1", "10.04:1"],
  ["text/accent on bg/primary", "5.44:1", "12.5:1"],
  ["buttons/primary-text on buttons/primary", "12.5:1", "13.16:1"],
];
