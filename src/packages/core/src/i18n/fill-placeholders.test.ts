// Korean particles after placeholders (BUG-26).
import { describe, expect, it } from 'vitest';

import { fillPlaceholders } from './fill-placeholders';

const fill = (text: string, name: string | number): string => fillPlaceholders(text, { name });

describe('fillPlaceholders particles (BUG-26)', () => {
  it('T-2631 · BUG-26: 을(를) follows the final consonant of a Hangul name: 재귀를, 합병정렬을', () => {
    expect(fill('{name}을(를) 폈습니다.', '재귀')).toBe('재귀를 폈습니다.');
    expect(fill('{name}을(를) 폈습니다.', '합병정렬')).toBe('합병정렬을 폈습니다.');
  });

  it('T-2632 · BUG-26: the other pairs 이(가) · 은(는) · 와(과) pick their form the same way', () => {
    expect(fill('{name}이(가)', '합병정렬')).toBe('합병정렬이');
    expect(fill('{name}이(가)', '재귀')).toBe('재귀가');
    expect(fill('{name}은(는)', '합병정렬')).toBe('합병정렬은');
    expect(fill('{name}은(는)', '재귀')).toBe('재귀는');
    expect(fill('{name}와(과)', '합병정렬')).toBe('합병정렬과');
    expect(fill('{name}와(과)', '재귀')).toBe('재귀와');
  });

  it('T-2633 · BUG-26: 으로(로) takes 로 after no final consonant and after ㄹ', () => {
    expect(fill('{name}으로(로)', '재귀')).toBe('재귀로');
    expect(fill('{name}으로(로)', '정렬')).toBe('정렬로');
    expect(fill('{name}으로(로)', '합병')).toBe('합병으로');
  });

  it('T-2634 · BUG-26: a name ending in a digit follows the Korean reading of the digit', () => {
    expect(fill('{name}을(를)', 'step1')).toBe('step1을');
    expect(fill('{name}을(를)', 'step2')).toBe('step2를');
    expect(fill('{name}을(를)', 'step3')).toBe('step3을');
    expect(fill('{name}을(를)', 'step4')).toBe('step4를');
    expect(fill('{name}을(를)', 'step6')).toBe('step6을');
    expect(fill('{name}을(를)', 'step9')).toBe('step9를');
    expect(fill('{name}을(를)', 0)).toBe('0을');
    expect(fill('{name}으로(로)', 'v1')).toBe('v1로');
    expect(fill('{name}으로(로)', 'v3')).toBe('v3으로');
  });

  it('T-2635 · BUG-26: a name ending in a Latin letter follows the Korean letter name (L M N R have a final consonant)', () => {
    expect(fill('{name}을(를)', 'mergeSort')).toBe('mergeSort를');
    expect(fill('{name}을(를)', 'sum')).toBe('sum을');
    expect(fill('{name}을(를)', 'fn')).toBe('fn을');
    expect(fill('{name}을(를)', 'factorial')).toBe('factorial을');
    expect(fill('{name}을(를)', 'bar')).toBe('bar을');
    expect(fill('{name}을(를)', 'heap')).toBe('heap를');
    expect(fill('{name}으로(로)', 'fact_L')).toBe('fact_L로');
  });

  it('T-2636 · BUG-26: closing quotes and marks after the placeholder are kept and skipped; marks inside the name are skipped', () => {
    expect(fill('“{name}”을(를) 읽지 못했습니다.', '재귀')).toBe('“재귀”를 읽지 못했습니다.');
    expect(fill('"{name}"을(를) 폈습니다.', '합병정렬')).toBe('"합병정렬"을 폈습니다.');
    expect(fill('{name}을(를)', 'sort_')).toBe('sort_를');
    expect(fill('{name}을(를)', '정렬!')).toBe('정렬!을');
  });

  it('T-2637 · BUG-26: a missing value, a text without a particle, and other languages stay as they were', () => {
    expect(fillPlaceholders('{name}을(를) {count}', { count: 3 })).toBe('{name}을(를) 3');
    expect(fill('Opened {name} again.', 'merge')).toBe('Opened merge again.');
    expect(fill('{name} 안', '재귀')).toBe('재귀 안');
    expect(fill('{name}을(를) {name}', '재귀')).toBe('재귀를 재귀');
  });
});
