# Mercedes-AMG G 63 · Exterior Studio

[사이트 열기](https://g63-exterior-studio.anne22221.chatgpt.site/)

메르세데스-AMG G 63의 외장, 실내, 주행 기술을 탐색하는 인터랙션 디자인 수업 프로젝트입니다.

## 실행

저장소 루트에서 Python 3로 정적 서버를 실행합니다.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

[로컬 미리보기](http://127.0.0.1:8000/)에서 확인합니다. 별도 빌드가 필요하지 않습니다. 손 인식을 사용하려면 localhost 또는 HTTPS에서 브라우저 카메라 권한을 허용하세요. 드래그와 버튼으로도 차량을 조작할 수 있습니다.

## 주요 기능

- 36개 시점의 차량 회전, 외장 도장과 나파 가죽 선택
- 손 위치에 따른 회전과 손가락 간격에 따른 확대·축소
- 브라우저에 차량 구성 저장 및 최대 3대 비교
- 운전석 스크롤 피닝, M177 엔진 분해 시퀀스와 부품 확대
- 최대 토크 구간 비교, 차동 잠금 구조 시각화, 오프로드 영상

## 자료

배포본의 정적 파일을 저장소 루트에 보관합니다. 사진과 영상, 모델, 손 인식 관련 파일은 `assets/`에 있습니다. 사이트에 포함된 외장 메탈릭 색상 일부는 시뮬레이션이며 엔진은 실물 사진을 참고한 재구성입니다.

메르세데스-벤츠 공식 사이트가 아닌 교육용 프로젝트입니다. [Mercedes-Benz](https://www.mercedes-benz.co.kr/passengercars/models/suv/g-class/amg.html), [Car and Driver](https://www.caranddriver.com/photos/g65593360/2025-mercedes-amg-g63-test-exterior-gallery/) 등 외부 자료의 권리는 각 권리자에게 있습니다.
