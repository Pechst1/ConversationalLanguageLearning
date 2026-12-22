"""«Le jour» — the daily session, its learning half.

The story of a day is written by hand and lies in the app (``web-frontend/components/jour``).
What makes it *this learner's* day comes from here, out of the records the rest of the app
already keeps (nothing is scheduled twice):

* :mod:`app.services.jour.practice` — «Getting ready»: the words that are due, the story's own
  words, the day's rule and the rules due for review, as items that can be posed in every
  format, and every answer written back to the word and grammar schedules;
* :mod:`app.services.jour.standing` — «Where you stand»: what is nailed, what is shaky, how far
  the next level is, what comes back tomorrow, and the weekly check of our own claims.
"""
