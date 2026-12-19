---
title: "Two Sum: LeetCode Discuss 풀이 글 초안"
tags:
  - plan
draft: true
---

# Two Sum: LeetCode Discuss 풀이 글 초안

[[promotion#리트코드 초보자 (2026-12-15)]]의 첫 시험. 문제 [1. Two Sum](https://leetcode.com/problems/two-sum/)의 Solutions 탭에 메인테이너 계정으로 올린다. 아직 올리지 않음.

- 그림: `two-sum-pair.png`(이 폴더, 왼쪽 NS 차트 · 오른쪽 같은 로직의 플로차트, 같은 축척). NS 차트는 `two-sum.ns.svg`, 플로차트는 Claude가 손으로 그린 `two-sum-flowchart.svg`(색 · 기호는 M72와 같게). PNG는 `node render-pair.mjs <src/apps/web/node_modules/@playwright/test/index.mjs의 절대 경로>`로 다시 만든다. NS 차트만 쓸 때는 `two-sum-ns.png`.
- 공유 링크: `two-sum.link.txt`(이 폴더).
- 올리기 전에 확인할 것: 공식 규칙 글(`/discuss/…/1024854/rules-of-leetcode-discuss`)은 2026-12-15 "Post not exist"(410)였고, 고객센터에는 풀이 글의 자기 홍보 · 외부 링크 · AI 글 규칙이 없었다. 글쓰기 화면의 안내는 로그인해야 보여, 메인테이너가 Claude의 브라우저에서 로그인하면 Claude가 읽는다. Two Sum의 풀이 글은 이미 아주 많아(맨 위 글의 추천 1.5천 ~ 1.2만, 2026-12-20) 새 글이 묻히기 쉽다. 풀이 글은 그 문제를 Accept한 뒤에만 쓸 수 있을 수 있다(확인 못 함).
- 지문은 옮기지 않았다.

## 영어 (올릴 글)

Title: `One-pass hash map, drawn as a single diagram (Python)`

~~~~text
# Intuition
For each number x, the partner we need is target - x. If we have already seen that partner, we are done. So keep a map from value to index while scanning once.

# Variables
- `x`: the number we are looking at now, `i`: its index (`enumerate(nums)` gives each index with its value).
- `need`: the number that would pair with `x`, that is `target - x`.
- `seen`: a dict (hash map) from each number we have already passed to its index. It answers "have I seen `need` before, and where?" in O(1).

# Approach
The whole solution fits in one Nassi–Shneiderman diagram (left; a structured flowchart without arrows: a loop is a box that wraps its body, an if splits into two columns):

[image: two-sum-pair.png]

The same logic as a flowchart is on the right, at the same scale.

[Edit](https://ariadnensd.com/#ns1.d.jZJNasMwEIWvIt6qAaWQ_oIhJ-gyS-OFEo0TUWsUpHEaE7ztumfsSVo5CS4NpN0JMe_7ngYdwMYTCshbmKbW33K6Tbs1NHyw1KA4oA7RG0EBE52xTFNOFho7iskFRjHTSCTieJ3yuNBeXhxbFNh2sgkMDdnQILFUm7YRaGzI2IV0zaB20hA0mrAywwUxeg3rzDoan1CUB7jMs7NTMntejw5Psgm5T_Ye37Fo_Q23PmklJq5JJpm2DLYbSctMOhG2MawopRGRiFjN1aFHr8_zd-N8HeI4W4eonFZ75VgRt56iERrsE1xI769Imciq-amxmqr9D_nDmHP1r4hjlftCo6Nh_0Mkzi7tj1fskaSNrMqMKjO30spV6Kteg8OIvbvEPv2xyXJfqblymZVx59jzP9oMBSqNnaO3409sLFkUZaURtsTn89KwTSgktqQRKbWNLDq_DM236PP9A33ffwE) with AriadneNSD

Read it top to bottom:
1. seen = {}: value → index of every number we have passed.
2. For each i, x: compute need = target - x.
3. If need is in seen, the answer is [seen[need], i].
4. Otherwise remember x: seen[x] = i.

Example: nums = [2, 7, 11, 15], target = 13

| step | i | x | need | in seen? | what happens |
| --- | --- | --- | --- | --- | --- |
| 1 | 0 | 2 | 11 | no | seen = {2: 0} |
| 2 | 1 | 7 | 6 | no | seen = {2: 0, 7: 1} |
| 3 | 2 | 11 | 2 | yes (index 0) | return [0, 2] |

Why check before storing? So a number is never paired with itself (nums = [3, 3], target = 6 still works: the second 3 finds the first).

# Complexity
- Time: O(n), one pass, each map lookup O(1) on average.
- Space: O(n) for the map.

# Code
```python
class Solution:
    def twoSum(self, nums: List[int], target: int) -> List[int]:
        seen = {}
        for i, x in enumerate(nums):
            need = target - x
            if need in seen:
                return [seen[need], i]
            seen[x] = i
        return []
```

---
I made AriadneNSD, the free NS diagram editor used above. This post was written in Korean and translated with AI.
~~~~

## 한국어 대역

제목: `해시 맵 한 번 훑기, 한 장의 그림으로 (Python)`

### 직관
수 x마다 짝이 될 수는 target - x다. 그 짝을 이미 봤으면 끝이다. 그래서 한 번 훑으면서 값 → 인덱스 맵을 들고 간다.

### 변수
- `x`: 지금 보는 수, `i`: 그 인덱스(`enumerate(nums)`가 인덱스와 값을 함께 내줌).
- `need`: `x`와 짝이 될 수, 곧 `target - x`.
- `seen`: 이미 지나온 수마다 그 인덱스를 담는 dict(해시 맵). "`need`를 전에 봤나, 봤다면 어디서?"에 O(1)로 답한다.

### 접근
풀이 전체가 NS 차트 한 장에 들어간다(왼쪽. 화살표 없는 구조적 순서도: 반복은 몸통을 감싸는 상자, if는 두 칸으로 갈라짐).

[그림: two-sum-pair.png]

오른쪽은 같은 로직의 플로차트입니다(같은 축척).

AriadneNSD로 [편집하기](https://ariadnensd.com/#ns1.d.jZJNasMwEIWvIt6qAaWQ_oIhJ-gyS-OFEo0TUWsUpHEaE7ztumfsSVo5CS4NpN0JMe_7ngYdwMYTCshbmKbW33K6Tbs1NHyw1KA4oA7RG0EBE52xTFNOFho7iskFRjHTSCTieJ3yuNBeXhxbFNh2sgkMDdnQILFUm7YRaGzI2IV0zaB20hA0mrAywwUxeg3rzDoan1CUB7jMs7NTMntejw5Psgm5T_Ye37Fo_Q23PmklJq5JJpm2DLYbSctMOhG2MawopRGRiFjN1aFHr8_zd-N8HeI4W4eonFZ75VgRt56iERrsE1xI769Imciq-amxmqr9D_nDmHP1r4hjlftCo6Nh_0Mkzi7tj1fskaSNrMqMKjO30spV6Kteg8OIvbvEPv2xyXJfqblymZVx59jzP9oMBSqNnaO3409sLFkUZaURtsTn89KwTSgktqQRKbWNLDq_DM236PP9A33ffwE)

위에서 아래로 읽는다.
1. seen = {}: 지나온 수마다 값 → 인덱스.
2. i, x마다 need = target - x를 구한다.
3. need가 seen에 있으면 답은 [seen[need], i].
4. 없으면 x를 기억한다: seen[x] = i.

예: nums = [2, 7, 11, 15], target = 13

| 단계  | i   | x   | need | seen에 있나 | 한 일                 |
| --- | --- | --- | ---- | -------- | ------------------- |
| 1   | 0   | 2   | 11   | 없음       | seen = {2: 0}       |
| 2   | 1   | 7   | 6    | 없음       | seen = {2: 0, 7: 1} |
| 3   | 2   | 11  | 2    | 있음(0번)   | [0, 2]를 돌려줌         |

왜 넣기 전에 찾나? 수가 자기 자신과 짝지어지지 않게 하려고(nums = [3, 3], target = 6도 된다: 둘째 3이 첫째 3을 찾는다).

### 복잡도
- 시간: O(n), 한 번 훑고 맵 조회는 평균 O(1).
- 공간: 맵에 O(n).

### 코드
(위와 같음)

---
위에서 쓴 무료 NS 차트 편집기 AriadneNSD는 제가 만들었습니다. 이 글은 한국어로 쓰고 AI로 옮겼습니다.
