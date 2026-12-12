import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.util.regex.Pattern;

public final class Physics {
    private static final double G = 9.8;
    private static final double TAU = 2 * Math.PI;
    private static final Pattern NUMBER = Pattern.compile("[+-]?(?:[0-9]+(?:\\.[0-9]*)?|\\.[0-9]+)(?:[eE][+-]?[0-9]+)?");

    private static double readNumber(String token) {
        if (!NUMBER.matcher(token).matches()) throw new NumberFormatException("INVALID_INPUT");
        return Double.parseDouble(token);
    }

    private static void require(boolean condition) {
        if (!condition) throw new IllegalArgumentException("INVALID_INPUT");
    }

    private static void need(double[] values, int count) {
        require(values.length == count);
        for (double value : values) require(Double.isFinite(value));
    }

    private static double[] motion(double mass, double speed, double radius) {
        double acceleration = speed * speed / radius;
        return new double[] {speed, acceleration, mass * acceleration};
    }

    public static double[] calculate(String mode, double[] values) {
        double[] result;
        switch (mode) {
            case "force": {
                need(values, 3);
                double mass = values[0], speed = values[1], radius = values[2];
                require(mass > 0 && radius > 0);
                double[] base = motion(mass, Math.abs(speed), radius);
                result = new double[] {base[1], base[2], mass * G};
                break;
            }
            case "period":
            case "omega": {
                need(values, 3);
                double mass = values[0], radius = values[1], input = values[2];
                boolean fromPeriod = mode.equals("period");
                require(mass > 0 && radius > 0 && (!fromPeriod || input > 0));
                double omega = fromPeriod ? TAU / input : Math.abs(input);
                double[] base = motion(mass, omega * radius, radius);
                result = fromPeriod ? new double[] {base[0], base[1], base[2], omega} : base;
                break;
            }
            case "rpm": {
                need(values, 1);
                result = new double[] {values[0] * (TAU / 60)};
                break;
            }
            case "bankAngle": {
                need(values, 2);
                double speed = values[0], radius = values[1];
                require(radius > 0);
                result = new double[] {Math.toDegrees(Math.atan((speed * speed / radius) / G))};
                break;
            }
            case "bankSpeed": {
                need(values, 3);
                double angle = values[0], radius = values[1], friction = values[2];
                require(angle >= 0 && angle < 90 && radius > 0 && friction >= 0);
                double tangent = Math.tan(Math.toRadians(angle));
                double denominator = 1 - friction * tangent;
                if (denominator <= 1e-12) throw new IllegalArgumentException("NO_FINITE_BOUND");
                result = new double[] {Math.sqrt(radius * G * (tangent + friction) / denominator)};
                break;
            }
            case "pendulum": {
                need(values, 3);
                double mass = values[0], length = values[1], angle = values[2];
                require(mass > 0 && length > 0 && angle > 0 && angle < 90);
                double theta = Math.toRadians(angle), radius = length * Math.sin(theta);
                double cosine = Math.cos(theta);
                result = new double[] {TAU * Math.sqrt(length * cosine / G), radius,
                    Math.sqrt(G * radius * Math.tan(theta)), mass * G / cosine};
                break;
            }
            case "loop": {
                need(values, 1);
                require(values[0] > 0);
                result = new double[] {Math.sqrt(G * values[0])};
                break;
            }
            default: throw new IllegalArgumentException("UNKNOWN_MODE");
        }
        for (double value : result)
            if (!Double.isFinite(value)) throw new IllegalArgumentException("OUT_OF_RANGE");
        return result;
    }

    private static void runLine(String line) {
        if (line.isBlank()) return;
        String[] parts = line.trim().split("\\s+");
        double[] values = new double[parts.length - 1];
        try {
            for (int i = 0; i < values.length; i++) values[i] = readNumber(parts[i + 1]);
            StringBuilder output = new StringBuilder("OK");
            for (double value : calculate(parts[0], values)) output.append(' ').append(value);
            System.out.println(output);
        } catch (NumberFormatException error) {
            System.out.println("ERROR INVALID_INPUT");
        } catch (IllegalArgumentException error) {
            System.out.println("ERROR " + error.getMessage());
        }
    }

    public static void main(String[] args) throws IOException {
        if (args.length > 0) {
            runLine(String.join(" ", args));
        } else {
            BufferedReader reader = new BufferedReader(new InputStreamReader(System.in));
            for (String line; (line = reader.readLine()) != null;) runLine(line);
        }
    }
}
