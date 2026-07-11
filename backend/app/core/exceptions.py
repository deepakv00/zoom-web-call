class DomainError(Exception):
    status_code = 400
    def __init__(self, detail: str) -> None: self.detail = detail

class MeetingNotFound(DomainError): status_code = 404
class ParticipantNotFound(DomainError): status_code = 404
class DuplicateMeetingCode(DomainError): status_code = 409
class DuplicateParticipant(DomainError): status_code = 409
class MeetingAlreadyEnded(DomainError): status_code = 409
