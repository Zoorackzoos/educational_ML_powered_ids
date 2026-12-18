# Brute Force Attack

> "In cryptography, a brute-force attack or exhaustive key search is a cryptanalytic attack that consists of an attacker submitting many possible keys or passwords with the hope of eventually guessing correctly. This strategy can theoretically be used to break any form of encryption that is not information-theoretically secure. However, in a properly designed cryptosystem the chance of successfully guessing the key is negligible." -[wikipedia, Brute-force attack, April 2026](https://en.wikipedia.org/wiki/Brute-force_attack)  

A easy-to-understand way on how brute force attacks are prevented is by making the user who's putting in the credentials: 
1. fill out a captcha, a robot test. 
2. verify their human-ness through a email or SMS code. *multifactor authentication*
3. blocking the IP address entering the credentials
4. longer passwords
5. credential input limits  

and most definitely more.  

It's common UNL Computing folklore, as well as just common CS folklore, that once quantum computing becomes more widely available to the public, all standard methods of encryption, password protection, and otherwise security will be at risk. This is because quantum computing in a short nutshell, is just a rapid upgrade in processing power of a normal computer via quantum mechanics.[[1](https://www.paloaltonetworks.com/cyberpedia/what-is-quantum-computings-threat-to-cybersecurity)]  

While that's fun to think about. of course, the answer is more nuanced. Quantum computers will not instantly break passwords, but instead compromise their means of transmission.[2](https://www.postquantumsecurity.org/publications/pqc_password.html)