::lead Godot 4용 천 시뮬레이션 애드온을 C++로 개발해 공개했습니다. Godot Asset Store에서 445회 다운로드됐습니다.

## 머리카락, 치마, 꼬리 시뮬레이션

::loop /media/bone-cloth-skirt.mp4 /media/bone-cloth-tail-vault.mp4 /media/bone-cloth-collision.mp4

시작 뼈와 끝 뼈를 지정하면 그 사이의 뼈가 천처럼 흔들립니다. 치마처럼 뼈 체인이 여러 개면 서로 연결해 함께 움직입니다. 자주 쓰는 설정은 프리셋 10종으로 제공합니다.

## KawaiiPhysics 이식

::youtube B8XE65gJaQk Bone Cloth 튜토리얼

Unreal 플러그인 KawaiiPhysics의 흔들림 계산과 충돌 처리를 Godot으로 이식했습니다. 에디터 도구는 Godot에 맞게 새로 만들었습니다. 충돌체 노드, 기즈모, 체인 편집 창, 프리셋 메뉴가 있습니다.

## 형태 유지와 원심력

::youtube wyOHvZir-po 원심력 효과

치마는 둥근 형태를 유지하고, 몸을 돌리면 원심력으로 퍼집니다. 천이 몸을 뚫거나 접히지 않도록 움직이는 범위를 제한했고, 움직이는 발판 위에서도 튀지 않습니다. Magica Cloth 2의 방식을 참고해 직접 구현했습니다.

## 뼈 없는 옷 지원

뼈가 없는 옷도 움직일 수 있습니다. 3D 툴바에서 옷을 Move, Fixed, Through로 칠하면, 단순화한 메시의 점마다 뼈가 자동으로 생깁니다. 옷은 이 뼈를 따라 GPU에서 움직이고, 블렌드셰이프도 그대로 동작합니다.

## 모바일과 웹

::loop /media/bone-cloth-android.mp4

Windows, Linux, macOS, Android, iOS, 웹 빌드를 CI로 자동화했습니다. 데모에 터치 조작을 넣어 휴대폰에서도 실행됩니다.

## 성능

프레임레이트가 달라도 같은 결과가 나오도록 일정한 간격으로 계산합니다. 캐릭터 한 명을 계산하는 데 60fps 기준 71마이크로초가 걸립니다. 바람 노드를 쓰면 가만히 서 있어도 천이 날리고, 화면 밖에 있거나 멀어지면 계산을 멈춥니다.
