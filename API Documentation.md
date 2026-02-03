API
User
    mutate:register, login, requestResetPassoword, verifyCodePassword, resetPassword
    query : Me
Leads
    mutate: addLead, updateLead
    query: get leads and visit
Interaction
    mutate: addInteraction
    query:my visit
Notification
    mutate: changeReadStatus
    query:  myActiveNotification


Lead also a Company
User is assigned to a company

Lead has a Interaction schdeduled by admin
User schedules own interaction
User logs on own 
User completes the interaction

Interaction:
Id
Subject: ``
LeadId
AssignedTo
InteractionType "scheduled", "self", "random"
PurposeofInteraction
InteractionMode "Phone" ...
AssignedBy
Note
Attempts
AssignedDate
CompletedDate
NextDate?
new(Interaction scheduled)----

Notification
UserId
Title
Description
Type (LeadAssigned, InteractionScheduled)
ReadStatus
IsDeleted

SyncService
Offline Mode


MobileApp
FieldRep Logs in
Sees AssignedLead
Sees ScheduledInteraction
--Completes Interaction
Brings New Lead

CRMZOHO
Admin
 Lead
    AssingedToUser-
    PublishToMobileApp: true? false? basedOn SupabaseId
    Publish(Button)- Copy data from CRM to Supabase 
        (find similar)
        how to know recentPublished
        Notification (AssignedUserId clicks on the link, clear recentPublished)
Account
ExistingLead
    AssignedTo FieldRep? (Assign)
    Interaction Scheduled? (schedule)
    Notification(New Interaction Scheduled)
NewLead
    AssignedTo FieldRep? (Assign)
    Interaction Scheduled? (schedule)

# Zoho Integration (REST)
Base URL: `/zoho`

## Users
`POST /zoho/users`
Creates or updates a user based on email.
```json
{
  "email": "user@example.com",
  "displayName": "User Name",
  "role": "REP"
}
```

## Leads
`POST /zoho/leads`
Creates or updates a lead based on email. Can link to a user.
```json
{
  "companyName": "Tech Corp",
  "email": "lead@techcorp.com",
  "assignedToUserEmail": "user@example.com",
  "contactName": "John Doe",
  "phone": "1234567890",
  "area": "Downtown"
}
```

## Interactions
`POST /zoho/interactions`
Creates a new interaction. Must link to User and Lead.
```json
{
  "subject": "Initial Meeting",
  "userEmail": "user@example.com",
  "leadEmail": "lead@techcorp.com",
  "notes": "Good meeting",
  "occurredAt": "2023-10-27T10:00:00Z"
}
```
