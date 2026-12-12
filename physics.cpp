#include <cmath>
#include <cstdlib>
#include <iomanip>
#include <iostream>
#include <sstream>
#include <regex>
#include <stdexcept>
#include <string>
#include <tuple>
#include <vector>

namespace physics {
constexpr double gravity = 9.8;
constexpr double pi = 3.14159265358979323846;
constexpr double tau = 2 * pi;
using Values = std::vector<double>;

Values motion(double mass, double speed, double radius) {
    const double acceleration = speed * speed / radius;
    return {speed, acceleration, mass * acceleration};
}

Values calculate(const std::string& mode, const Values& values) {
    const auto need = [&](std::size_t count) {
        if (values.size() != count) throw std::invalid_argument("INVALID_INPUT");
        for (double value : values)
            if (!std::isfinite(value)) throw std::invalid_argument("INVALID_INPUT");
    };
    const auto require = [](bool valid) {
        if (!valid) throw std::invalid_argument("INVALID_INPUT");
    };
    Values result;
    if (mode == "force") {
        need(3);
        const auto [mass, speed, radius] = std::tuple{values[0], values[1], values[2]};
        require(mass > 0 && radius > 0);
        const auto base = motion(mass, std::abs(speed), radius);
        result = {base[1], base[2], mass * gravity};
    } else if (mode == "period" || mode == "omega") {
        need(3);
        const auto [mass, radius, input] = std::tuple{values[0], values[1], values[2]};
        require(mass > 0 && radius > 0 && (mode == "omega" || input > 0));
        const double omega = mode == "period" ? tau / input : std::abs(input);
        result = motion(mass, omega * radius, radius);
        if (mode == "period") result.push_back(omega);
    } else if (mode == "rpm") {
        need(1);
        result = {values[0] * (tau / 60)};
    } else if (mode == "bankAngle") {
        need(2);
        const double speed = values[0], radius = values[1];
        require(radius > 0);
        result = {std::atan((speed * speed / radius) / gravity) * 180 / pi};
    } else if (mode == "bankSpeed") {
        need(3);
        const auto [angle, radius, friction] = std::tuple{values[0], values[1], values[2]};
        require(angle >= 0 && angle < 90 && radius > 0 && friction >= 0);
        const double tangent = std::tan(angle * pi / 180);
        const double denominator = 1 - friction * tangent;
        if (denominator <= 1e-12) throw std::range_error("NO_FINITE_BOUND");
        result = {std::sqrt(radius * gravity * (tangent + friction) / denominator)};
    } else if (mode == "pendulum") {
        need(3);
        const auto [mass, length, angle] = std::tuple{values[0], values[1], values[2]};
        require(mass > 0 && length > 0 && angle > 0 && angle < 90);
        const double theta = angle * pi / 180;
        const double radius = length * std::sin(theta), cosine = std::cos(theta);
        result = {tau * std::sqrt(length * cosine / gravity), radius,
                  std::sqrt(gravity * radius * std::tan(theta)), mass * gravity / cosine};
    } else if (mode == "loop") {
        need(1);
        require(values[0] > 0);
        result = {std::sqrt(gravity * values[0])};
    } else {
        throw std::invalid_argument("UNKNOWN_MODE");
    }
    for (double value : result)
        if (!std::isfinite(value)) throw std::range_error("OUT_OF_RANGE");
    return result;
}
}

void run_line(const std::string& line) {
    std::istringstream stream(line);
    std::string mode, token;
    if (!(stream >> mode)) return;
    physics::Values values;
    static const std::regex number(R"([+-]?(?:[0-9]+(?:\.[0-9]*)?|\.[0-9]+)(?:[eE][+-]?[0-9]+)?)");
    try {
        while (stream >> token) {
            if (!std::regex_match(token, number)) throw std::invalid_argument("INVALID_INPUT");
            values.push_back(std::strtod(token.c_str(), nullptr));
        }
    } catch (const std::exception&) {
        std::cout << "ERROR INVALID_INPUT\n";
        return;
    }
    try {
        const auto result = physics::calculate(mode, values);
        std::cout << "OK";
        for (double value : result) std::cout << ' ' << std::setprecision(15) << value;
        std::cout << '\n';
    } catch (const std::exception& error) {
        std::cout << "ERROR " << error.what() << '\n';
    }
}

int main(int argc, char* argv[]) {
    if (argc > 1) {
        std::string line = argv[1];
        for (int i = 2; i < argc; ++i) line += std::string(" ") + argv[i];
        run_line(line);
    } else {
        for (std::string line; std::getline(std::cin, line);) run_line(line);
    }
}
