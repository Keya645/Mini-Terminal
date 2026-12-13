#include "terminal.h"
#include <iostream>
#include <string>

int main() {
    Terminal term;

    std::cout << "TermiX v1.0.0 – Mini Command Line Simulator" << std::endl;
    std::cout << "Type 'help' to see available commands." << std::endl;
    std::cout << "--------------------------------------------" << std::endl;

    std::string line;
    while (true) {
        std::cout << "user@termix:~$ ";
        if (!std::getline(std::cin, line)) break; 

        term.addHistory(line);
        term.process(line);
    }

    return 0;
}