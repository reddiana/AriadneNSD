---
title: 판별 유니온과 기술자 표
tags:
  - til
updated: 2026-11-29
---

# 판별 유니온과 기술자 표

## 한 줄 요약

TypeScript에서 종류를 `kind` 필드로 가르는 **판별 유니온(discriminated union)** 을 쓰면, 종류마다 다른 일을 하는 곳마다 `switch (kind)`가 생긴다. 종류에 관한 사실(예: 자식 목록이 어디 있나)을 **표(기술자, descriptor) 하나**에 두고 로직은 그 표를 읽게 하면, 종류를 하나 더할 때 고칠 곳이 표로 모인다.

## 백엔드로 비유하면

Java의 `enum`에 필드와 메서드를 두는 것과 같다.

```java
enum Shape {
  CIRCLE(true), SQUARE(false);
  final boolean round;
  Shape(boolean round) { this.round = round; }
}
// 쓰는 쪽: if (shape.round) ...   (switch (shape)가 퍼지지 않음)
```

`switch (shape)`를 여기저기 쓰는 대신 enum 안의 필드를 읽으면, 새 상수를 더할 때 enum 한 곳만 고치면 된다. TypeScript의 기술자 표가 이 enum 본문에 해당한다.

## 두 방식

```ts
// 1. 쓰는 곳마다 switch
function childSeqs(b: Block): Seq[] {
  switch (b.kind) {
    case 'if': return [b.yes.seq, b.no.seq];
    case 'while': return [b.body];
    case 'process': return [];
  }
}

// 2. 사실은 표에, 로직은 표를 읽음
const descriptors = {
  process: { group: 'leaf' },
  if: { group: 'branching' },
  while: { group: 'loop' },
} satisfies Record<Block['kind'], { group: string }>;

if (descriptors[b.kind].group === 'loop') { /* ... */ }
```

## 완전성 검사가 확인해 주는 것

`switch`에서 모든 `kind`를 다루지 않으면 컴파일러가 알려 준다(`never`에 대입하거나 `Record<Kind, …>` 표에서 키가 빠지면 오류). 새 종류를 더하면 **표의 빈 칸과 빠진 `case`는 컴파일 오류**로 드러난다.

## 확인하지 못하는 것

완전성 검사는 `switch`와 `Record` 키만 본다. 아래는 새 종류가 생겨도 그대로 컴파일된다.

- `if (kind === 'x' || kind === 'y')`처럼 종류를 분류하는 비교
- 문자열 `switch`(`kind` 타입이 아닌 `string`을 받는 곳)
- 문자열로 조립한 키(`` `${kind}-icon` ``)

그래서 두 가지로 보완한다.

- **종류의 목록에서 생성하는 테스트:** 종류 목록을 한 곳에서 꺼내 종류마다 같은 시험을 돌리면, 새 종류는 따로 쓰지 않아도 시험대에 오른다.
- **경계 검사:** 로직 파일에서 `kind ===` 비교와 문자열 `switch`를 lint나 스크립트로 막아, 사실은 표에서만 읽게 한다.

## AriadneNSD에서 어디에 쓰나

블록 종류의 표는 `src/packages/core/src/model/block-kinds.ts`의 `blockDescriptors`다. 종류의 묶음(`group`), 글자의 역할, 가지의 규칙, 만드는 함수가 한 행에 있고, 자식 시퀀스는 접근자 `childSeqs` · `withChildSeqs`로 읽고 바꾼다. 명령과 `editor`는 종류를 직접 가르지 않고 이 표를 읽는다.

스파이크에서 잰 효과: 블록 셋을 다시 추가할 때 고칠 파일이 **48개에서 23개**로, 그 가운데 명령과 `editor`의 로직 파일이 **27개에서 0개**로 줄었다. 근거와 수치는 [[block-kind-descriptor-spike]], 결정은 [[0055-block-kind-descriptor|ADR-0055]].
