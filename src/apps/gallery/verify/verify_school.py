"""Checks the gallery's classroom examples: the English school text, read by the fixed grammar of
school.py, must compute what a reference computes; Korean and German must have the same structure.
Run through verify.py (which imports these classes), or alone: python verify_school.py [-v]"""
import calendar
import math
import random
import sys
import unittest

import school

SPECS = school.load()
# The names each example's Input blocks supply, in order (the text says them in words).
INPUTS = {
    'maximum': ('a', 'n'),
    'sum-average': ('a', 'n'),
    'linear-search': ('a', 'n', 'x'),
    'bubble-sort': ('a', 'n'),
    'selection-sort': ('a', 'n'),
    'insertion-sort': ('a', 'n'),
    'prime-test': ('n',),
    'factorial': (),
    'fibonacci': ('n',),
    'leap-year': ('year',),
    'number-guessing': ('guess',),
    'grades': ('points',),
}


def load(algo):
    src = school.transpile(SPECS[algo]['en'], INPUTS[algo])
    ns = {}
    exec(compile(src, f'{algo}.school.py', 'exec'), ns)
    return ns


def run(algo, values, rand=None):
    """Runs main() with the inputs `values` (a dict, or a function of the name) and returns the
    outputs: a single value, or a tuple when an Output block lists several."""
    ns = load(algo)
    outputs = []

    def read(*names):
        return [values(name) if callable(values) else values[name] for name in names]

    ns['_input_'] = read
    ns['_output_'] = lambda *xs: outputs.append(xs[0] if len(xs) == 1 else xs)
    ns['_random_'] = rand
    ns['main']()
    return outputs


def array(values):
    """An array indexed from 1, as in the diagrams."""
    return [None] + list(values)


def random_lists(seed, count=1500, smallest=0):
    rnd = random.Random(seed)
    cases = [[1], [2, 1], [1, 2], [3, 3, 3], list(range(10)), list(range(10, 0, -1))]
    if smallest == 0:
        cases.append([])
    for _ in range(count):
        cases.append([rnd.randint(-9, 9) for _ in range(rnd.randint(smallest, 25))])
    return cases


class SchoolLocales(unittest.TestCase):
    def test_every_english_block_fits_the_grammar(self):
        for algo in SPECS:
            self.assertIn(algo, INPUTS)
            load(algo)

    def test_korean_and_german_have_the_same_structure(self):
        for algo, spec in SPECS.items():
            english = school.diagram_skeleton(spec['en'])
            for locale in ('ko', 'de'):
                self.assertEqual(school.diagram_skeleton(spec[locale]), english, f'{algo} {locale}')

    def test_the_grammar_rejects_what_it_does_not_know(self):
        for blocks in (['print(x)'], [['while', 'repeat 3 times', []]],
                       [['exit', 'return']], [['parallel', '', []]]):
            with self.assertRaises(school.Untranslatable):
                school.transpile([{'head': {'kind': 'method', 'text': 'x'}, 'body': blocks}])


class SchoolSorts(unittest.TestCase):
    def test_sorts_sort(self):
        for algo in ('bubble-sort', 'selection-sort', 'insertion-sort'):
            for case in random_lists(4):
                a = array(case)
                self.assertEqual(run(algo, {'a': a, 'n': len(case)}), [a], algo)
                self.assertEqual(a[1:], sorted(case), (algo, case))


class SchoolSimple(unittest.TestCase):
    def test_maximum(self):
        for case in random_lists(5, smallest=1):
            self.assertEqual(run('maximum', {'a': array(case), 'n': len(case)}), [max(case)])

    def test_sum_and_average(self):
        self.assertEqual(run('sum-average', {'a': array([]), 'n': 0}), [(0, 'no average')])
        for case in random_lists(6, smallest=1):
            got = run('sum-average', {'a': array(case), 'n': len(case)})
            self.assertEqual(got, [(sum(case), sum(case) / len(case))])

    def test_linear_search(self):
        rnd = random.Random(7)
        for case in random_lists(8):
            for x in (rnd.randint(-9, 9), 100, *case[:2]):
                got = run('linear-search', {'a': array(case), 'n': len(case), 'x': x})
                if x in case:
                    self.assertEqual(got, [('found at position', case.index(x) + 1)])
                else:
                    self.assertEqual(got, ['not found'])

    def test_prime_test_agrees_with_trial_division(self):
        for n in range(0, 201):
            is_prime = n >= 2 and all(n % d for d in range(2, n))
            want = 'n is a prime' if is_prime else 'n is not a prime'
            self.assertEqual(run('prime-test', {'n': n}), [want], n)

    def test_factorial_both_ways(self):
        ns = load('factorial')
        for n in range(0, 25):
            self.assertEqual(ns['factorial'](n), math.factorial(n), n)
            self.assertEqual(ns['factorialRec'](n), math.factorial(n), n)

    def test_fibonacci(self):
        want = [0, 1]
        while len(want) < 40:
            want.append(want[-1] + want[-2])
        for n in range(0, 41):
            self.assertEqual(run('fibonacci', {'n': n}), want[:n], n)

    def test_leap_year(self):
        for year in range(1800, 2401):
            want = 'leap year' if calendar.isleap(year) else 'no leap year'
            self.assertEqual(run('leap-year', {'year': year}), [want], year)

    def test_grades(self):
        for points in range(0, 101):
            want = ('A' if points >= 90 else 'B' if points >= 80 else 'C' if points >= 70 else
                    'D' if points >= 60 else 'E' if points >= 50 else 'F')
            self.assertEqual(run('grades', {'points': points}), [want], points)


class SchoolNumberGuessing(unittest.TestCase):
    def play(self, secret, guesses):
        """Plays against the secret with a strategy that sees the outputs so far."""
        drawn, outputs = [], []

        def rand(low, high):
            drawn.append((low, high))
            return secret

        ns = load('number-guessing')
        ns['_input_'] = lambda *names: [guesses(outputs) for _ in names]
        ns['_output_'] = lambda *xs: outputs.append(xs[0] if len(xs) == 1 else xs)
        ns['_random_'] = rand
        ns['main']()
        self.assertEqual(drawn, [(1, 100)])
        return outputs

    def test_fixed_guesses(self):
        sequence = iter([50, 25, 37, 31, 34, 33])
        outputs = self.play(33, lambda seen: next(sequence))
        self.assertEqual(outputs, ['too big', 'too small', 'too big', 'too small', 'too big',
                                   ('correct! tries:', 6)])

    def test_right_at_once(self):
        self.assertEqual(self.play(42, lambda seen: 42), [('correct! tries:', 1)])

    def test_halving_needs_at_most_seven(self):
        for secret in range(1, 101):
            bounds = {'low': 1, 'high': 100, 'last': None}

            def halve(seen):
                if seen and bounds['last'] is not None:
                    if seen[-1] == 'too small':
                        bounds['low'] = bounds['last'] + 1
                    elif seen[-1] == 'too big':
                        bounds['high'] = bounds['last'] - 1
                bounds['last'] = (bounds['low'] + bounds['high']) // 2
                return bounds['last']

            outputs = self.play(secret, halve)
            self.assertEqual(outputs[-1][0], 'correct! tries:')
            self.assertLessEqual(outputs[-1][1], 7, secret)
            self.assertEqual(len(outputs), outputs[-1][1], secret)


if __name__ == '__main__':
    unittest.main(argv=[sys.argv[0]] + sys.argv[1:], verbosity=2 if '-v' in sys.argv else 1)
