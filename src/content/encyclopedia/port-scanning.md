# Port Scanning
> "A port scanner is an application designed to probe a server or host for open ports. Such an application may be used by administrators to verify security policies of their networks and by attackers to identify network services running on a host and exploit vulnerabilities.
> 
> A port scan or portscan is a process that sends client requests to a range of server port addresses on a host, with the goal of finding an active port; this is not a nefarious process in and of itself. The majority of uses of a port scan are not attacks, but rather simple probes to determine services available on a remote machine." [-wikipedia, Port Scanner, November 2026](https://en.wikipedia.org/wiki/Port_scanner)

Port scanning was one of the 3 types of attacks this project's machine learning model detects.  

Port scanning attacks are more concentrated on finding open ports to exploit later, than to execute a attack on. Someone would want to do a port scanning attack if they wanted to get past a firewall.

Port scanning reveals weaknesses in a network's services and applications.

each port number corresponds to a service or application. Some applications can use multiple ports at once. It's common for website developers to host their testing website locally.  
The port number they choose can vary wildly, but it's recommended to avoid:
* port 80 - this is used very frequently for HTTP traffic
* port 443 - this is used very frequently for HTTPS traffic
* ports 0 to 1023 - operating systems reserve these ports for more low level operating system activities. to run a server on a port in this number range requires higher security permissions
* ports 1024 to 49151 - these are ok. you can use these.


| Port Number	 | Common Frameworks & Tools	                                        | Origin / Reason                                                                                            |
|-------------|------------------------------------------------------------------|------------------------------------------------------------------------------------------------------------|
| 3000	        | React, Next.js, Node.js, Express, Ruby on Rails                  | Popularized by Rails and Express tutorials as a memorable, unprivileged port.                              |
| 8080        | 	Java (Spring Boot, Apache Tomcat), Jenkins, general HTTP proxies | Chosen as an easy-to-remember alternative to standard HTTP port 80 that does not require admin privileges. |
| 8000	        | Python (Django, FastAPI, http.server), PHP (Laravel)             | Selected as a clean, round number safely above the restricted system range.                                |
| 5173	        | Vite (modern React, Vue, and Svelte setups)                      | Chosen as an alphanumeric nod to the name "VITE" (5=V, 1=I, 7=T, 3=E).                                     |
| 5000	        | Python (Flask), ASP.NET Core, lightweight local APIs             | Often used for backend prototypes and serves as a common fallback port.                                    |
| 4200        | 	Angular CLI	                                                      | Set as the standard default port for Angular development servers.                                          |
*table inferred from [this article](https://dev.to/safvantsy/why-everyone-uses-localhost3000-the-history-of-dev-ports-3000-8000-8080-5173-llg)*

Port scanning can be used as a diagnostic tool for a user's operating system (OS), service versions, or if a firewall is in place at all.