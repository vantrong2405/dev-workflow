# Database design

Plan / ticket: 
Spec change: 
Scope: tables required by the affected scenarios. Everything else is listed under Deferred.

## Entities and why
| Table | Purpose and the flow or AC that needs it | Key columns (type, null, default) |
|---|---|---|
| | | |

## Relationships
| From | To | Kind (1-1, 1-n, n-n) | On delete | Index |
|---|---|---|---|---|
| | | | | |

## ERD
```text
(ASCII boxes and connectors; one box per table with its key columns)
```

## Rules in the schema vs in code
| Rule | In the schema (unique, check, FK, enum, not null) | In the service (spec scenario ID) |
|---|---|---|
| | | |

## Deferred
Tables and columns the business rules will need later, and the spec scenario that will introduce them.

## Questions for the user
Decisions that change the design (for example, "can an order have several recipients?"). Each names the
table or column it affects.

## Approval
| Item | Decision |
|---|---|
| Design approved by | |
| Date | |
| Revision (SHA-256 of the proposed schema draft) | |
