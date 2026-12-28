my $t = shift; my $pid = fork; if (!$pid) { setpgrp(0,0); exec @ARGV or exit 127 }
$SIG{ALRM} = sub { kill 'KILL', -$pid; waitpid $pid,0; print "TIMEOUT after ${t}s\n"; exit 124 }; alarm $t; waitpid $pid,0; exit($? >> 8 || ($? & 127 ? 1 : 0));
