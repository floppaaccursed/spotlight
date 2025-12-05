# Goal / Premise
Spotlight is a web application for browsing different concerts / tours and buying tickets to those events. Users can pay on the website to receive a ticket to a show of their interest per mail. The user's musical interests and location are used to recommend concerts in proximity to the user.
# Microservices
The project will utilize multiple micro services to provide functionality.
## User management (Core)
Users will have the ability to create an account on Spotlight. There will be a distinction between normal users and privileged users with administrative access.
## Recommendations 
Depending on a users declared musical interests and location, the application will decide on which concerts to recommend to the user.
## Reviews 
Users will be able to review concerts they have been to, to make it possible for others to compare the quality of live shows or tours as a whole.
## Concert Catalog (Core)
The webpage will display various concerts that have taken place or will take place in the future. Admin users will be able to create concert entries manually, but it will also be possible to gather information about concerts using public APIs.
## Payment (Core)
Tickets to concerts can be bought over the application. That means users need to be able to pay using PayPal or other payment services.
(Note: we don't actually have access to real tickets, so this feature will be implemented as a proof of concept.)
## Delivery (Core)
After buying a ticket, it will be sent to the user's email address, where the user can download and print it.
## Microservices Map
![](images/Pasted%20image%2020250923162755.png)
# Team
Leon Fuchs: Product Catalog, Recommendations 
Michael Stampfer: User Management, Reviews
Levian Kolly: Payment, Delivery
