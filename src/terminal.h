#ifndef TERMINAL_H
#define TERMINAL_H

#include <string>
#include <vector>
#include <iostream>


class Terminal {
public:
    Terminal();
    ~Terminal();

    
    void process(const std::string& line);

    
    void addHistory(const std::string& cmd);

    
    void showHistory() const;

    
    void clearScreen();

private:
    std::vector<std::string> m_history;

    
    void cmdHelp() const;
    void cmdAbout() const;
    void cmdDate() const;
    void cmdTime() const;
    void cmdEcho(const std::vector<std::string>& args) const;
    void cmdWhoami() const;
    void cmdCalc(const std::vector<std::string>& args) const;
    void cmdLs() const;

    // Split a line into tokens by whitespace
    static std::vector<std::string> split(const std::string& line);
};

#endif 