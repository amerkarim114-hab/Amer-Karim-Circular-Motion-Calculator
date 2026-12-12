"""Circular motion calculator. Input and output values use SI units."""
import math
import re
import sys

G = 9.8
TAU = 2 * math.pi

NUMBER = re.compile(r'[+-]?(?:[0-9]+(?:\.[0-9]*)?|\.[0-9]+)(?:[eE][+-]?[0-9]+)?')

def read_number(token):
    if not NUMBER.fullmatch(token):
        raise ValueError('INVALID_INPUT')
    return float(token)



def motion(mass, speed, radius):
    acceleration = speed * speed / radius
    return [speed, acceleration, mass * acceleration]


def force(mass, speed, radius):
    _, acceleration, radial_force = motion(mass, abs(speed), radius)
    return [acceleration, radial_force, mass * G]


def from_period(mass, radius, period):
    omega = TAU / period
    return [*motion(mass, omega * radius, radius), omega]


def bank_speed(angle, radius, friction):
    tangent = math.tan(math.radians(angle))
    denominator = 1 - friction * tangent
    if denominator <= 1e-12:
        raise ValueError('NO_FINITE_BOUND')
    return [math.sqrt(radius * G * (tangent + friction) / denominator)]


def pendulum(mass, length, angle):
    theta = math.radians(angle)
    radius = length * math.sin(theta)
    cosine = math.cos(theta)
    return [TAU * math.sqrt(length * cosine / G), radius,
            math.sqrt(G * radius * math.tan(theta)), mass * G / cosine]


def positive(value):
    return value > 0


def any_finite(_value):
    return True


OPERATIONS = {
    'force': ((positive, any_finite, positive), force),
    'period': ((positive, positive, positive), from_period),
    'omega': ((positive, positive, any_finite), lambda m, r, w: motion(m, abs(w) * r, r)),
    'rpm': ((any_finite,), lambda rpm: [rpm * (TAU / 60)]),
    'bankAngle': ((any_finite, positive), lambda v, r: [math.degrees(math.atan((v * v / r) / G))]),
    'bankSpeed': ((lambda a: 0 <= a < 90, positive, lambda f: f >= 0), bank_speed),
    'pendulum': ((positive, positive, lambda a: 0 < a < 90), pendulum),
    'loop': ((positive,), lambda r: [math.sqrt(G * r)]),
}


def calculate(mode, values):
    if mode not in OPERATIONS:
        raise ValueError('UNKNOWN_MODE')
    rules, evaluate = OPERATIONS[mode]
    if len(values) != len(rules) or any(not math.isfinite(v) or not rule(v)
                                       for rule, v in zip(rules, values)):
        raise ValueError('INVALID_INPUT')
    result = evaluate(*values)
    if not all(map(math.isfinite, result)):
        raise ValueError('OUT_OF_RANGE')
    return result


def run_line(line):
    mode, *params = line.split()
    try:
        values = [read_number(parameter) for parameter in params]
    except ValueError:
        return 'ERROR INVALID_INPUT'
    try:
        return 'OK ' + ' '.join(format(value, '.15g') for value in calculate(mode, values))
    except ValueError as error:
        return f'ERROR {error}'


if __name__ == '__main__':
    for row in ([' '.join(sys.argv[1:])] if len(sys.argv) > 1 else sys.stdin):
        if row.strip():
            print(run_line(row))
