#include "terminal.h"

#include <ctime>
#include <sstream>
#include <iomanip>
#include <algorithm>
#include <cstdlib>

#ifdef __EMSCRIPTEN__
#include <emscripten.h>
#endif

Terminal::Terminal() {
    std::srand(static_cast<unsigned int>(std::time(nullptr)));
}

Terminal::~Terminal() = default;

std::vector<std::string> Terminal::split(const std::string& line) {
    std::vector<std::string> tokens;
    std::istringstream iss(line);
    std::string token;
    while (iss >> token) {
        tokens.push_back(token);
    }
    return tokens;
}

void Terminal::process(const std::string& line) {
    if (line.empty()) return;

    auto tokens = split(line);
    if (tokens.empty()) return;

    std::string cmd = tokens[0];
    std::transform(cmd.begin(), cmd.end(), cmd.begin(),
                   [](unsigned char c) { return static_cast<char>(std::tolower(c)); });

    std::vector<std::string> args(tokens.begin() + 1, tokens.end());

    if (cmd == "help") {
        cmdHelp();
    } else if (cmd == "about") {
        cmdAbout();
    } else if (cmd == "date") {
        cmdDate();
    } else if (cmd == "time") {
        cmdTime();
    } else if (cmd == "echo") {
        cmdEcho(args);
    } else if (cmd == "clear") {
        clearScreen();
    } else if (cmd == "whoami") {
        cmdWhoami();
    } else if (cmd == "calc") {
        cmdCalc(args);
    } else if (cmd == "history") {
        showHistory();
    } else if (cmd == "ls") {
        cmdLs();
    } else {
        std::cout << "termix: command not found: " << cmd << std::endl;
        std::cout << "Type 'help' to see available commands." << std::endl;
    }
}

void Terminal::addHistory(const std::string& cmd) {
    if (cmd.empty()) return;
    if (!m_history.empty() && m_history.back() == cmd) return;
    m_history.push_back(cmd);
}

void Terminal::showHistory() const {
    if (m_history.empty()) {
        std::cout << "No history yet." << std::endl;
        return;
    }
    for (size_t i = 0; i < m_history.size(); ++i) {
        std::cout << "  " << (i + 1) << "  " << m_history[i] << std::endl;
    }
}

void Terminal::clearScreen() {
    std::cout << "\033[2J\033[H" << std::flush;
}

void Terminal::cmdHelp() const {
    std::cout << "Available Commands:" << std::endl;
    std::cout << "  help       - Show this help message" << std::endl;
    std::cout << "  about      - Display project information" << std::endl;
    std::cout << "  date       - Show current date" << std::endl;
    std::cout << "  time       - Show current time" << std::endl;
    std::cout << "  echo <text>- Print custom text back to terminal" << std::endl;
    std::cout << "  clear      - Clear the terminal screen" << std::endl;
    std::cout << "  whoami     - Display current user information" << std::endl;
    std::cout << "  calc <exp> - Perform a calculation (e.g. calc 10 + 20)" << std::endl;
    std::cout << "  history    - Show previously executed commands" << std::endl;
    std::cout << "  ls         - List simulated files and folders" << std::endl;
}

void Terminal::cmdAbout() const {
    std::cout << "TermiX – Mini Command Line Simulator" << std::endl;
    std::cout << "Version: 1.0.0" << std::endl;
    std::cout << "Author: Keya Sen" << std::endl;
    std::cout << "Language: C++ (command processing), HTML/CSS/JS (UI), WebAssembly (optional)" << std::endl;
    std::cout << "Description: A lightweight in-browser terminal emulator simulating basic shell commands." << std::endl;
}

void Terminal::cmdDate() const {
    std::time_t now = std::time(nullptr);
    std::tm* local = std::localtime(&now);
    char buffer[128];
    std::strftime(buffer, sizeof(buffer), "%A, %B %d, %Y", local);
    std::cout << buffer << std::endl;
}

void Terminal::cmdTime() const {
    std::time_t now = std::time(nullptr);
    std::tm* local = std::localtime(&now);
    char buffer[128];
    std::strftime(buffer, sizeof(buffer), "%H:%M:%S", local);
    std::cout << buffer << std::endl;
}

void Terminal::cmdEcho(const std::vector<std::string>& args) const {
    if (args.empty()) {
        std::cout << "" << std::endl;
        return;
    }
    for (size_t i = 0; i < args.size(); ++i) {
        if (i > 0) std::cout << " ";
        std::cout << args[i];
    }
    std::cout << std::endl;
}

void Terminal::cmdWhoami() const {
    std::cout << "keya@termix" << std::endl;
    std::cout << "Shell: /bin/termix-sh" << std::endl;
}

void Terminal::cmdCalc(const std::vector<std::string>& args) const {
    if (args.empty()) {
        std::cout << "Usage: calc <expression>  (e.g. calc 10 + 20)" << std::endl;
        return;
    }

    std::string expr;
    for (size_t i = 0; i < args.size(); ++i) {
        if (i > 0) expr += " ";
        expr += args[i];
    }

    for (char c : expr) {
        if (!std::isdigit(static_cast<unsigned char>(c)) &&
            c != '+' && c != '-' && c != '*' && c != '/' &&
            c != '(' && c != ')' && c != '.' && c != ' ') {
            std::cout << "Error: invalid characters in expression" << std::endl;
            return;
        }
    }

    size_t pos = 0;
    double result = 0.0;
    bool ok = parseExpression(expr, pos, result);

    if (!ok || pos != expr.size()) {
        std::cout << "Error: invalid expression" << std::endl;
        return;
    }

    std::cout << expr << " = " << result << std::endl;
}

bool Terminal::parseExpression(const std::string& s, size_t& pos, double& out) {
    double left;
    if (!parseTerm(s, pos, left)) return false;

    while (pos < s.size()) {
        while (pos < s.size() && s[pos] == ' ') ++pos;
        if (pos >= s.size()) break;
        char op = s[pos];
        if (op != '+' && op != '-') break;
        ++pos;

        double right;
        if (!parseTerm(s, pos, right)) return false;
        if (op == '+') left += right; else left -= right;
    }
    out = left;
    return true;
}

bool Terminal::parseTerm(const std::string& s, size_t& pos, double& out) {
    double left;
    if (!parseFactor(s, pos, left)) return false;

    while (pos < s.size()) {
        while (pos < s.size() && s[pos] == ' ') ++pos;
        if (pos >= s.size()) break;
        char op = s[pos];
        if (op != '*' && op != '/') break;
        ++pos;

        double right;
        if (!parseFactor(s, pos, right)) return false;
        if (op == '*') left *= right;
        else {
            if (right == 0.0) return false;
            left /= right;
        }
    }
    out = left;
    return true;
}

bool Terminal::parseFactor(const std::string& s, size_t& pos, double& out) {
    while (pos < s.size() && s[pos] == ' ') ++pos;
    if (pos >= s.size()) return false;

    if (s[pos] == '(') {
        ++pos;
        double val;
        if (!parseExpression(s, pos, val)) return false;
        while (pos < s.size() && s[pos] == ' ') ++pos;
        if (pos >= s.size() || s[pos] != ')') return false;
        ++pos;
        out = val;
        return true;
    }

    std::string num;
    while (pos < s.size() && (std::isdigit(static_cast<unsigned char>(s[pos])) || s[pos] == '.')) {
        num += s[pos];
        ++pos;
    }
    if (num.empty()) return false;

    try {
        out = std::stod(num);
    } catch (...) {
        return false;
    }
    return true;
}

void Terminal::cmdLs() const {
    struct Entry { const char* name; bool isDir; };
    static const Entry entries[] = {
        {"bin", true}, {"etc", true}, {"home", true}, {"usr", true},
        {"var", true}, {"src", true}, {"tmp", true},
        {"README.md", false}, {"package.json", false}, {"logo.png", false}
    };
    for (const auto& e : entries) {
        std::cout << (e.isDir ? "📁 " : "📄 ") << e.name << std::endl;
    }
}