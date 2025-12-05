# Scenario
After authenticating, the user chooses a ticket from the product catalogue, creating an order request for the Payment API.
The Payment service checks the user's session with the User Management service and processes the payment, then requests the Order service to deliver the tickets.
![](../../images/User_Buys_Ticket.drawio.png)
## Error cases
### Authentication Failure
If the session received by the Payment service is invalid, the order won't be created and the API will respons with a 401 error.
### Ticket unavailable
If the ticket requested by the user is not present in the product catalogue or is sold out, the Product Catalogue displays an error on the frontend.