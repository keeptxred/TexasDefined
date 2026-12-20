"""Validate independent viewport detail against source-based identity expectations."""
def verify_identity_rows(rows, expected_identity):
    widths = (1366, 390, 320)
    assert len(expected_identity) == 25
    expected = {(slug, width) for slug in expected_identity for width in widths}
    assert len(rows) == 75 and {(row['slug'], row['width']) for row in rows} == expected
    summaries = {}
    for row in rows:
        slug = row['slug']
        e = expected_identity[slug]
        assert row['pass'] is True
        assert row['mascot'] == e['mascot'] and row['verifiedAt'] == e['verifiedAt']
        assert row['visibleOfficialSourceUrl'] == e['sourceUrl']
        heading, team = row['heading'], row['teamName']
        assert heading.endswith(' ' + e['mascot'] + ' Football') and heading != e['mascot'] + ' Football'
        assert team.endswith(' ' + e['mascot']) and team != e['mascot']
        assert summaries.setdefault(slug, (heading, team)) == (heading, team)
    return summaries
